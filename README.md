# Francis Robles: portfolio

The source of my personal portfolio site: a fast, static site built with Astro, TypeScript and Tailwind. Every page is generated at build time,
all of the content lives in plain text files in the repository, and the only JavaScript that ships is for the interactions described below.

> This is a work in progress. A few entries are still marked `TODO`; they are placeholders for content I have not written yet, never made-up content.

## What is in it

- **A "second brain" on the landing page.** A force-directed graph, in the spirit of Obsidian, that connects my stack, projects, certifications,
  communities, leadership and hobbies. It is built from the site's own content, so adding an entry adds a dot. Dots can be dragged; resting on one
  opens a small card describing it; clicking one zooms into its page, which is loaded behind the dot so the arrival is seamless.
- **Projects.** A list on one side and the selected project's picture on the other, with a smooth zoom between pictures. Opening a project zooms
  into its picture. Each case study has headline numbers that count up, an interactive architecture diagram, MacBook and iPhone mockups for
  screenshots, and a technology-choices section.
- **Stack.** The technologies I work with, each with a short note on what it is and the projects that used it.
- **Certifications, Leadership and About.** Credentials grouped by provider, a roadmap of the communities I help run, and a timeline.
- **Lab.** Side projects and experiments as square picture cards. One entry hosts a live demo of the SVG goo filter behind the sidebar's liquid
  navigation.
- **Writing** and **Off the keyboard**, and a **Contact** page with a validated form that stays disabled until an endpoint is configured.
- **Design.** A dark, Apple-inspired look with one accent colour, a sidebar with a liquid active marker, and page-wide type sizes and colours
  defined once as variables. Motion respects `prefers-reduced-motion`, and the interactive pieces work with a keyboard and on touch screens.

## Built with

| | |
|---|---|
| Framework | [Astro](https://astro.build) 7, static output, view transitions |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS 4, plus a few hand-written styles |
| Content | Astro content collections with Zod schemas, MDX for long entries |
| Graph | [D3](https://d3js.org) 7, loaded from a CDN only on the landing page |
| Icons | Phosphor, Lucide and Simple Icons, inlined at build time |
| Fonts | Geist, Geist Mono and Instrument Serif, self-hosted through Fontsource |

There is no database, no server and no client framework.

## Getting started

You need Node.js 22 or newer.

```bash
git clone https://github.com/zeppyyyy/francis-portfolio-website.git
cd francis-portfolio-website
npm install
npm run dev
```

The site is then at http://localhost:4321. Other commands:

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server with live reload |
| `npm run build` | Type-check, then build the site into `dist/` |
| `npm run preview` | Serve the built site locally |

The build output is plain static files, so it can be hosted anywhere that serves static files. Set the real domain in `astro.config.mjs` (`site`) so
the sitemap and canonical links are correct.

## How it is organized

```
src/
  pages/          one file per page
  components/     reusable pieces: the landing graph, the corner waves, a project cover, the social icons...
  layouts/        the shared page frame, sidebar and theme handling
  content/        the content, one file per entry, grouped by collection
  content.config.ts   the shape of every collection (fields, optional fields)
  data/           site.json, plus rules several pages share: how a cover is shown, how a logo is found, what feeds the graph
  scripts/        behaviour shared by several pages: count-up numbers, opening a page from a picture or a dot
  styles/global.css   design tokens (colours, type sizes, radii) and the few global styles
public/           files served as they are: project logos, provider logos
```

## Working on the content

Content is plain text. Each entry in `src/content/<collection>/` is a `.mdx` file (front matter, then the write-up) or a `.yaml` file (data only).
The fields a collection accepts are defined in `src/content.config.ts`, and the build fails with a clear message if a file does not fit.

- **Add a project:** create `src/content/projects/<name>.mdx`. Put its picture in `public/images/project_logos/`. A white-on-transparent logo needs
  `white` in its file name and sits on a dark panel; set `coverBg: "#hex"` to choose the panel colour. It then appears on the Projects page and on the
  landing graph.
- **Add a certification, community, skill, organization, Lab entry or post:** add a file to its folder, copying an existing one.
- **Identity and links:** `src/data/site.json`.
- **Change the look:** the colours, type sizes and radii are variables at the top of `src/styles/global.css`.

Optional fields (leave them out and the feature simply does not appear):

- Project `architecture`, `choices`, `results`, `macScreenshot` / `phoneScreenshot`, `category` and `status`
- Skill `status` and `note`
- Certification `expires`
- Lab `experiment` (a live demo inside the entry's page) and `repo` (the card then opens that GitHub repository)
- Contact form: `formEndpoint` in `site.json` (a Formspree or Web3Forms URL)

## Status

There is no automated test suite yet; the checks are the strict type check that runs as part of `npm run build` and trying the pages in a browser.
