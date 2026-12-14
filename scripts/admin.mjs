#!/usr/bin/env node
// Starts the private, local-only content admin.
//   - Editor (Keystatic):  http://localhost:4400/keystatic   (an Astro dev server with ADMIN=1)
//   - Publish page:        http://localhost:4401              (commits and pushes your content changes)
// Both listen on this computer only (127.0.0.1). There is no login because nobody else can reach them.
import { spawn, execFile } from 'node:child_process';
import { createServer } from 'node:http';
import { promisify } from 'node:util';

const run = promisify(execFile);
const EDITOR = 4400, PUBLISH = 4401;
const CONTENT_PATHS = ['src/content', 'src/data', 'src/assets', 'public']; // only content is ever committed by Publish

// 1. The editor.
const astro = spawn(process.execPath, ['node_modules/astro/bin/astro.mjs', 'dev', '--host', '127.0.0.1', '--port', String(EDITOR)], {
  stdio: 'inherit',
  env: { ...process.env, ADMIN: '1' },
});
astro.on('exit', (code) => process.exit(code ?? 0));

// 2. The publish page.
const git = (...args) => run('git', args, { cwd: process.cwd(), windowsHide: true, maxBuffer: 10 * 1024 * 1024 });

async function state() {
  try { await git('rev-parse', '--is-inside-work-tree'); } catch { return { repo: false }; }
  const { stdout } = await git('status', '--porcelain', '--', ...CONTENT_PATHS);
  const changes = stdout.split('\n').filter(Boolean).map((l) => ({ flag: l.slice(0, 2).trim() || '?', file: l.slice(3) }));
  let remote = '';
  try { remote = (await git('remote', 'get-url', 'origin')).stdout.trim(); } catch {}
  return { repo: true, changes, remote };
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const page = (body) => `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Publish · Portfolio admin</title><style>
:root{color-scheme:light dark;--bg:#fff;--text:#1d1d1f;--muted:#6e6e73;--line:#d2d2d7;--accent:#0066cc}
@media(prefers-color-scheme:dark){:root{--bg:#000;--text:#f5f5f7;--muted:#a1a1a6;--line:#38383a;--accent:#2997ff}}
body{font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;background:var(--bg);color:var(--text);max-width:640px;margin:0 auto;padding:48px 24px}
h1{font-size:28px;font-weight:600;margin:0 0 4px}p.m{color:var(--muted);margin:4px 0 24px}a{color:var(--accent)}
ul{list-style:none;padding:0;margin:0 0 24px;border-top:1px solid var(--line)}li{padding:10px 0;border-bottom:1px solid var(--line);font:14px ui-monospace,Menlo,Consolas,monospace;display:flex;gap:12px}
li b{width:20px;color:var(--muted);font-weight:400}input[type=text]{width:100%;box-sizing:border-box;padding:12px;border:1px solid var(--line);border-radius:12px;background:transparent;color:inherit;font:inherit;margin:8px 0 16px}
button{background:var(--accent);color:#fff;border:0;border-radius:999px;padding:12px 24px;font:inherit;font-weight:500;cursor:pointer}button:disabled{opacity:.4;cursor:not-allowed}
pre{white-space:pre-wrap;border:1px solid var(--line);border-radius:12px;padding:12px;font-size:13px}code{background:rgba(127,127,127,.15);padding:2px 6px;border-radius:6px}
</style><body>${body}</body></html>`;

async function render(result = '') {
  const s = await state();
  const head = `<h1>Publish</h1><p class="m">Send your content changes live. <a href="http://localhost:${EDITOR}/keystatic">Back to the editor</a></p>`;
  if (!s.repo) {
    return page(`${head}<p>This folder is not a Git repository yet, so there is nowhere to publish to. One-time setup, after you choose a host:</p>
<pre>git init\ngit add -A\ngit commit -m "Initial commit"\ngit remote add origin &lt;your GitHub repository URL&gt;\ngit push -u origin main</pre>
<p>Connect that repository to Vercel, Netlify, or Cloudflare Pages. After that, this page publishes with one click.</p>`);
  }
  const list = s.changes.length ? `<ul>${s.changes.map((c) => `<li><b>${esc(c.flag)}</b><span>${esc(c.file)}</span></li>`).join('')}</ul>` : '<p class="m">No unpublished changes.</p>';
  const warn = s.remote ? '' : '<p>No remote is set, so changes will be saved as a commit but not pushed. Add one with <code>git remote add origin &lt;url&gt;</code>.</p>';
  return page(`${head}${result}<p><strong>${s.changes.length}</strong> changed file${s.changes.length === 1 ? '' : 's'}${s.remote ? ` · pushes to <code>${esc(s.remote)}</code>` : ''}</p>${list}${warn}
<form method="post" action="/publish"><label>Message<input type="text" name="message" value="Update content" maxlength="120"></label>
<button ${s.changes.length ? '' : 'disabled'}>Publish</button></form>`);
}

const isLocal = (req) => /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host ?? '');
createServer(async (req, res) => {
  // Refuse anything that is not a direct request to localhost (blocks DNS-rebinding and cross-site posts).
  const origin = req.headers.origin;
  if (!isLocal(req) || (origin && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin))) { res.writeHead(403).end('Forbidden'); return; }
  const send = (html, code = 200) => { res.writeHead(code, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }); res.end(html); };
  try {
    if (req.method === 'POST' && req.url === '/publish') {
      let raw = ''; for await (const c of req) raw += c;
      const message = (new URLSearchParams(raw).get('message') || 'Update content').replace(/[\r\n]+/g, ' ').slice(0, 120);
      const s = await state();
      if (!s.repo || !s.changes.length) return send(await render());
      await git('add', '--', ...CONTENT_PATHS);
      await git('commit', '-m', message);
      let out = 'Committed.';
      if (s.remote) { const p = await git('push'); out = `Committed and pushed. ${p.stderr || p.stdout}`.trim(); }
      return send(await render(`<pre>${esc(out)}</pre>`));
    }
    send(await render());
  } catch (e) {
    send(page(`<h1>Publish failed</h1><pre>${esc(e.stderr || e.message)}</pre><p><a href="/">Try again</a></p>`), 500);
  }
}).listen(PUBLISH, '127.0.0.1', () => {
  console.log(`\n  Portfolio admin\n  Editor:   http://localhost:${EDITOR}/keystatic\n  Publish:  http://localhost:${PUBLISH}\n  (private to this computer; press Ctrl+C to stop)\n`);
  const open = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', `http://localhost:${EDITOR}/keystatic`]] : null;
  if (open) setTimeout(() => spawn(open[0], open[1], { stdio: 'ignore', detached: true }).unref(), 4000);
});
