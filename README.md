# Francis Robles: portfolio

Astro + TypeScript + Tailwind. Static pages, almost no JavaScript. All content lives in `src/content` and `src/data/site.json`, so
you can change it without touching components.

## Everyday commands

| Command | What it does |
|---|---|
| `npm run dev` | The site, at http://localhost:4322 (use `-- --port 4322`) |
| `npm run admin` | The private content admin (see below) |
| `npm run build` | Type check, build, and verify the build contains no admin code |

## Adding content without code: the local admin

```
npm run admin
```

- **Editor:** http://localhost:4400/keystatic. Add, edit, and delete projects, writing, Lab entries, certifications,
  organizations, communities, timeline, skills, and "Off the keyboard" interests. Upload images and your resume PDF here too.
  **Site details** holds your name, statement, links, resume, and availability.
- **Publish:** http://localhost:4401. Shows what changed and commits and pushes it with one click.
- It runs on this computer only (`127.0.0.1`), so it needs no login. It is never part of the deployed site: it loads only when
  `ADMIN=1`, and `npm run build` fails if any admin code reaches `dist/`.

### One-time publishing setup (after you choose a host)

```
git init
git add -A
git commit -m "Initial commit"
git remote add origin <your GitHub repository URL>
git push -u origin main
```

Connect the repository to Vercel, Netlify, or Cloudflare Pages (build command `npm run build`, output folder `dist`). From then on,
**Publish** pushes your content and the host rebuilds the site in about a minute.

## Where things are

- `src/content/<collection>/` holds one file per entry. Entries with a long write-up are `.mdx`; data-only entries are `.yaml`.
  The admin writes these files, and they are plain text, so editing them by hand also works.
- `src/data/site.json` holds name, statement, links, and availability.
- `public/` holds files served as-is (resume, project screenshots, provider logos).
- `src/assets/` holds images that Astro optimizes (photos, community logos, leadership photos).
- `keystatic.config.tsx` defines the admin's forms. If you add a field to a collection in `src/content.config.ts`, add it here too.
- `scripts/contours/` generates the contour-line texture from real elevation data (not shipped with the site).

## Checks

`npm run build` runs the type check and the build, then confirms no admin code ended up in the site.
`npx tsx scripts/check-admin-content.ts` reads every content file through the admin's forms and reports any file that does not fit.
There is no lint or automated test suite in this project yet.

## Optional content that adds features

These fields exist in the admin. Leave them empty and the feature simply does not appear, so nothing is ever shown that you did not write.

- **Project: Architecture diagram.** List the parts of the system (name, what it is responsible for, which column, what it talks to). The case study then shows an interactive diagram.
- **Project: Technology choices.** Pairs of "what I chose" and "why". Shown as a list after the case study.
- **Project: Category and Status.** Shown as a small label on the project card and the case study.
- **Stack: Status and How I use it.** Mark a technology as "learning", or add one line in your own words. Selecting the technology on the Stack page shows it, with a neutral "what it is" line and the projects that used it.
- **Certification: Expires.** Shown in the details sheet.
- **Lab: Built-in live demo.** An entry can host a small demo inside its page. One is included: the goo filter sandbox.
- **Writing.** Reading time is calculated from the post. A topic filter appears automatically once there are four or more posts with at least two topics.
- **Contact form.** Set the form endpoint in Site details (a Formspree or Web3Forms URL). Until then the form stays disabled rather than pretending to send.
