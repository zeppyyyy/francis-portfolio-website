import { getCollection } from 'astro:content';
import * as simple from 'simple-icons';
import { techNotes } from './techNotes';

// A node that lives somewhere on the site carries a `href`, the `section` it belongs to, and a one-line `blurb`. Hovering it
// for two seconds opens a small card with these. Nodes without a href (ideas, topics) have no card.
// The card can also show a picture: `photo` fills the top of the card, `logo` is a small mark on a quiet tile (`logoPath` is an
// inline SVG path, `logoDark` a variant for dark mode).
export type GraphNode = { id: string; kind: string; href?: string; section?: string; blurb?: string; photo?: string; photoBg?: string; logo?: string; logoDark?: string; logoPath?: string };
export type GraphData = { nodes: GraphNode[]; links: { source: string; target: string }[] };

// The "second brain" on the landing page, built from the site's own content, so it grows when you add a project,
// certification, community or skill. Entries still marked as placeholders are left out.
const real = <T extends { data: { placeholder?: boolean } }>(list: T[]) => list.filter((e) => !e.data.placeholder);
// Logos for technologies and providers, found the same way the Stack page finds them.
const alias: Record<string, string> = { vue: 'vuedotjs', html: 'html5', tailwind: 'tailwindcss', cuda: 'nvidia' };
const techLogo = (name: string): Pick<GraphNode, 'logoPath' | 'logo' | 'logoDark'> => {
  if (/^(aws|amazon web services)$/i.test(name.trim())) return { logo: '/logos/AWSLOGOBLACK.png', logoDark: '/logos/AWSLOGOWHITE.png' };
  if (/^pearson/i.test(name)) return { logo: '/logos/pearsonlogo.png' };
  const plain = name.toLowerCase().replace(/\+/g, 'plus').replace(/\./g, 'dot').replace(/&/g, 'and').replace(/[^a-z0-9]/g, '');
  const slug = alias[plain] ?? plain;
  const icon = slug ? (simple as unknown as Record<string, { path: string }>)['si' + slug[0].toUpperCase() + slug.slice(1)] : undefined;
  return icon ? { logoPath: icon.path } : {};
};
const clean = (s: string) => s.replace(/\s*\(.*\)\s*$/, '').trim();

// Providers whose name differs from the technology in the Stack page.
const issuerTech: Record<string, string> = { 'Amazon Web Services': 'AWS', Anthropic: 'Claude', NVIDIA: 'CUDA' };

export async function getGraphData(): Promise<GraphData> {
  const [skills, projects, orgs, certs, communities, interests] = await Promise.all([
    getCollection('skills'), getCollection('projects'), getCollection('organizations'),
    getCollection('certifications'), getCollection('communities'), getCollection('interests'),
  ]);

  const nodes = new Map<string, string>();
  const info = new Map<string, Omit<GraphNode, 'id' | 'kind'>>();
  const about = (id: string, meta: Omit<GraphNode, 'id' | 'kind'>) => { if (!info.has(id)) info.set(id, meta); };
  const links: GraphData['links'] = [];
  const add = (id: string, kind: string) => { if (id && !nodes.has(id)) nodes.set(id, kind); return id; };
  const link = (a: string, b: string) => { if (a && b && a !== b && nodes.has(a) && nodes.has(b)) links.push({ source: a, target: b }); };
  const child = (parent: string, id: string, kind: string) => { add(id, kind); link(parent, id); };

  add('Brain', 'core');
  ['Tech stack', 'Projects', 'Leadership', 'Certifications', 'Communities', 'Hobbies', 'Ideas'].forEach((hub) => { add(hub, 'hub'); link('Brain', hub); });
  about('Brain', { href: '/about', section: 'About', blurb: 'Who I am, and how this site is put together.' });
  about('Tech stack', { href: '/stack', section: 'Stack', blurb: 'The languages, frameworks and tools I work with.' });
  about('Projects', { href: '/work', section: 'Projects', blurb: 'Case studies: what I built, how, and what it produced.' });
  about('Leadership', { href: '/leadership', section: 'Leadership', blurb: 'Student communities I have led and supported.' });
  about('Certifications', { href: '/credentials', section: 'Certifications', blurb: 'Credentials from AWS, NVIDIA, Anthropic and Pearson.' });
  about('Communities', { href: '/leadership', section: 'Leadership', blurb: 'The communities I belong to.' });
  about('Hobbies', { href: '/off-the-keyboard', section: 'Off the keyboard', blurb: 'What I do away from the screen.' });

  // Tech stack: a hub per group, then each technology.
  real(skills).sort((a, b) => a.data.order - b.data.order).forEach((g) => {
    child('Tech stack', g.data.group, 'group');
    about(g.data.group, { href: '/stack', section: 'Stack', blurb: `${g.data.items.length} technologies in this group.` });
    g.data.items.forEach((i) => {
      child(g.data.group, i.name, 'tech');
      about(i.name, { href: '/stack', section: 'Stack', blurb: i.note ?? techNotes[i.name.toLowerCase()], ...techLogo(i.name) });
    });
  });

  // Projects: linked to the technologies they used. A technology not on the Stack page becomes its own dot.
  // A project counts once it has a real title, even while some of its case study is still being written.
  projects.filter((p) => !/^todo/i.test(p.data.title)).forEach((p) => {
    child('Projects', p.data.title, 'project');
    about(p.data.title, { href: p.data.link ?? `/work/${p.id}`, section: 'Project', blurb: p.data.summary, photo: p.data.cover, photoBg: p.data.coverBg });
    p.data.stack.filter((s) => !/^todo/i.test(s)).forEach((s) => {
      const tech = clean(s);
      if (!nodes.has(tech)) child('Tech stack', tech, 'tech');
      link(p.data.title, tech);
    });
  });

  // Certifications: a hub per provider, linked to the matching technology.
  real(certs).sort((a, b) => a.data.order - b.data.order).forEach((c) => {
    const issuer = c.data.issuer.replace(/^Amazon Web Services$/, 'AWS').replace(/^Pearson.*$/, 'Pearson');
    child('Certifications', issuer, 'group');
    link(issuer, issuerTech[c.data.issuer] ?? '');
    child(issuer, c.data.name, 'cert');
    about(issuer, { href: '/credentials', section: 'Certifications', blurb: `Certifications from ${c.data.issuer}.`, ...techLogo(c.data.issuer) });
    about(c.data.name, { href: '/credentials', section: 'Certification', blurb: [c.data.issuer, c.data.level].filter(Boolean).join(' · '), ...techLogo(c.data.issuer) });
    if (c.data.category) { add(c.data.category, 'topic'); link(c.data.name, c.data.category); }
  });

  // Leadership and communities, linked to a technology they share.
  const techIn = (name: string) => [...nodes.entries()].find(([id, k]) => k === 'tech' && new RegExp(`\\b${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(name))?.[0] ?? '';
  real(orgs).sort((a, b) => a.data.order - b.data.order).forEach((o) => { child('Leadership', o.data.name, 'org'); about(o.data.name, { href: `/leadership/${o.id}`, section: 'Leadership', blurb: o.data.summary, photo: o.data.cover?.src }); link(o.data.name, techIn(o.data.name)); });
  real(communities).sort((a, b) => a.data.order - b.data.order).forEach((c) => { child('Communities', c.data.name, 'community'); about(c.data.name, { href: '/leadership', section: 'Community', blurb: c.data.line, logo: c.data.logo?.src }); link(c.data.name, techIn(c.data.name)); });

  // Away from the keyboard.
  ['Badminton', 'Hiking'].forEach((h) => {
    child('Hobbies', h, 'hobby');
    const photo = interests.find((i) => i.data.title.toLowerCase().includes(h.toLowerCase()))?.data.photos[0]?.src.src;
    about(h, { href: '/off-the-keyboard', section: 'Off the keyboard', blurb: 'What I do away from the screen.', photo });
  });

  // Ideas: what the work is about. Computer vision, edge computing, datasets and the rest come from the Visionix research.
  ['Creativity', 'Curiosity', 'Design', 'Typography', 'Motion', 'Taste', 'Writing', 'Research', 'Learning', 'Patterns', 'Storytelling',
   'Computer vision', 'Deep learning', 'Edge computing', 'Datasets', 'Synthetic data', 'Fine-tuning', 'Real-time systems', 'Public safety', 'Fullstack', 'Accessibility'].forEach((i) => child('Ideas', i, 'idea'));
  [['Design', 'Typography'], ['Design', 'Motion'], ['Design', 'Taste'], ['Creativity', 'Design'], ['Curiosity', 'Learning'], ['Learning', 'Research'], ['Writing', 'Storytelling'],
   ['Patterns', 'TensorFlow'], ['Patterns', 'PyTorch'], ['Hiking', 'Curiosity'], ['Badminton', 'Patterns'], ['Design', 'Tailwind'], ['Design', 'React'], ['Design', 'Accessibility'],
   ['Computer vision', 'Visionix'], ['Computer vision', 'Deep learning'], ['Deep learning', 'PyTorch'], ['Deep learning', 'TensorFlow'], ['Deep learning', 'Fine-tuning'],
   ['Fine-tuning', 'Datasets'], ['Datasets', 'Synthetic data'], ['Synthetic data', 'Visionix'], ['Edge computing', 'Visionix'], ['Edge computing', 'Real-time systems'],
   ['Real-time systems', 'Visionix'], ['Public safety', 'Visionix'], ['Research', 'Computer vision'], ['Research', 'Public safety'], ['Fullstack', 'React'], ['Fullstack', 'Python'],
   ['Fullstack', 'PostgreSQL'], ['Fullstack', 'Visionix'], ['Edge computing', 'AWS'], ['Real-time systems', 'CUDA'], ['AI', 'Deep learning'], ['AI', 'Computer vision'],
  ].forEach(([a, b]) => link(a, b));

  // The Leadership and Projects hubs borrow a picture from the first entry that has one.
  const hubPhoto = (hub: string, ids: (string | undefined)[]) => { const photo = ids.map((id) => (id ? info.get(id)?.photo : undefined)).find(Boolean); if (photo && info.has(hub)) info.set(hub, { ...info.get(hub)!, photo }); };
  hubPhoto('Leadership', real(orgs).map((o) => o.data.name));
  hubPhoto('Projects', projects.map((p) => p.data.title));

  return { nodes: [...nodes].map(([id, kind]) => ({ id, kind, ...info.get(id) })), links };
}
