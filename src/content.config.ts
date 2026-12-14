import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const lenses = ['software', 'ai', 'ml', 'cloud'] as const;

// Every collection is a folder in src/content/<name>. Entries with a long-form body are .mdx files; data-only
// entries are .yaml files. Both are written by the local admin (see keystatic.config.tsx) and are still plain text,
// so they can also be edited by hand. Date-like fields are plain strings so a "TODO" placeholder is valid.
const entries = (name: string) => glob({ pattern: '**/*.{md,mdx,yaml}', base: `./src/content/${name}` });
const collection = <T extends z.ZodRawShape>(name: string, shape: T) =>
  defineCollection({ loader: entries(name), schema: z.object(shape) });

// The admin may leave an empty optional field as "" or null. Treat that as "not set" rather than failing the build.
const blank = (v: unknown) => (v === '' || v === null ? undefined : v);
const optUrl = z.preprocess(blank, z.url().optional());
const optStr = z.preprocess(blank, z.string().optional());

const placeholder = z.boolean().default(false); // true = content is a TODO

const projects = collection('projects', {
  title: z.string(),
  summary: z.string(), // one line
  metric: z.object({ value: z.string(), label: z.string() }), // one key metric
  lenses: z.array(z.enum(lenses)).min(1),
  featured: z.boolean().default(false),
  order: z.number().default(100),
  link: optUrl, // where a click goes: live site, App Store, Play Store... Without it, the case study page opens.
  cover: optStr, // screenshot path in /public, e.g. /projects/name.png
  coverBg: optStr, // colour behind a white logo (a hex like #213C51). Without it, the logo sits on a near-black panel.
  macScreenshot: optStr, // screenshot shown in the MacBook on the case study page, e.g. /projects/name-mac.png
  phoneScreenshot: optStr, // screenshot shown in the iPhone, e.g. /projects/name-phone.png
  role: z.string(),
  stack: z.array(z.string()).max(8), // previews show the first 5
  links: z.object({ demo: optUrl, repo: optUrl }).default({}),
  status: z.preprocess(blank, z.enum(['Shipped', 'In progress', 'Concept', 'Archived']).optional()), // shown on the card
  category: optStr, // e.g. "Web app", "Mobile app", "Machine learning"
  // Interactive architecture diagram (optional). Each part: its name, what it is responsible for, and what it talks to.
  architecture: z.array(z.object({
    name: z.string(),
    role: z.string(),
    layer: z.number().default(0), // 0 = leftmost column (e.g. client), 1 = next (e.g. API), 2 = next (e.g. data)...
    connectsTo: z.array(z.string()).default([]), // names of other parts
  })).default([]),
  // Up to four headline numbers, shown big at the top of the case study. Real numbers only.
  results: z.array(z.object({ value: z.string(), label: z.string() })).max(4).default([]),
  // "Technology choices and reasoning" (optional): what was chosen, and why.
  choices: z.array(z.object({ tech: z.string(), reason: z.string() })).default([]),
  placeholder,
});

const lab = defineCollection({
  loader: entries('lab'),
  schema: ({ image }) => z.object({
    name: z.string(),
    why: z.string(), // one line: why I built this
    status: z.enum(['Shipped', 'In progress', 'Experimental', 'Archived']),
    cover: image().optional(), // the picture on the card; clicking it opens the page that shows how it was made
    coverAlt: z.string().default(''),
    demo: optUrl,
    repo: optUrl,
    experiment: z.preprocess(blank, z.enum(['goo']).optional()), // a built-in live demo that runs inside the Lab page
    order: z.number().default(100),
    placeholder,
  }),
});

const posts = collection('posts', {
  title: z.string(),
  date: optStr, // YYYY-MM-DD; a draft can leave it empty
  topics: z.array(z.string()).max(3),
  summary: z.string(),
  placeholder,
});

const certifications = collection('certifications', {
  name: z.string(),
  issuer: z.string(),
  category: z.string(), // section heading on the page: AI, Cloud, Engineering...
  date: z.string(),
  credentialId: z.string(),
  level: optStr, // shown in the details sheet
  icon: z.string().default('award'), // any Lucide icon name
  verifyUrl: optUrl,
  expires: optStr, // expiry date, if the credential expires
  projects: z.array(z.string()).default([]), // project slugs where it was applied
  order: z.number().default(100),
  placeholder,
});

// Organizations I have led or supported. The body holds the full list of highlights.
const organizations = defineCollection({
  loader: entries('organizations'),
  schema: ({ image }) => z.object({
    name: z.string(),
    role: z.string(),
    place: z.string(), // city or campus
    start: z.string(),
    end: z.string().default('Present'),
    summary: z.string(), // one line shown on the roadmap
    metrics: z.array(z.object({ value: z.string(), label: z.string() })).max(3), // real numbers only
    cover: image().optional(),
    coverAlt: z.string().default(''),
    order: z.number().default(100),
    placeholder,
  }),
});

const events = collection('events', {
  name: z.string(),
  date: z.string(),
  role: z.string(), // organizer, speaker, mentor...
  link: optUrl, // slides or photos
  order: z.number().default(100),
  placeholder,
});

const testimonials = collection('testimonials', {
  quote: z.string(),
  author: z.string(),
  role: z.string(),
  order: z.number().default(100),
  placeholder,
});

const experience = collection('experience', {
  title: z.string(),
  org: z.string(),
  start: z.string(),
  end: z.string().default('Present'),
  kind: z.enum(['role', 'education', 'milestone']).default('role'),
  order: z.number().default(100), // lower = more recent
  placeholder,
});

const skills = collection('skills', {
  group: z.string(), // Languages, AI/ML, Cloud/DevOps, Data, Tools
  items: z.array(z.object({
    name: z.string(),
    projects: z.array(z.string()).default([]),
    status: z.preprocess(blank, z.enum(['using', 'learning']).optional()), // "learning" is labelled on the Stack page
    note: optStr, // one line on how you use it (shown when the technology is selected)
  })),
  order: z.number().default(100),
  placeholder,
});

// Personal interests shown on the About page (max 4 are displayed).
// Privacy: elevation profiles must not reveal routes you take regularly.
const interests = defineCollection({
  loader: entries('interests'),
  schema: ({ image }) => z.object({
    title: z.string(),
    line: z.string(), // one short, specific sentence
    photos: z.array(z.object({ src: image(), alt: z.string() })).max(3).default([]),
    stats: z.array(z.object({ value: z.number(), unit: optStr, label: z.string() })).max(2).default([]),
    visual: z.enum(['elevation', 'rally', 'none']).default('none'),
    elevation: z.array(z.number()).min(2).optional(), // elevation profile, left to right
    score: optStr, // memorable match score, e.g. "21–19" (shown as flip digits)
    order: z.number().default(100),
    placeholder,
  }),
});

// Communities I belong to (shown on the Leadership page). A click goes to the community's own site.
const communities = defineCollection({
  loader: entries('communities'),
  schema: ({ image }) => z.object({
    name: z.string(),
    line: z.string(), // one line: what it is, or your part in it
    since: optStr, // e.g. "Member since 2024"
    url: optUrl, // the community's website or page
    logo: image().optional(),
    logoAlt: z.string().default(''),
    order: z.number().default(100),
    placeholder,
  }),
});

export const collections = { communities, interests, projects, lab, posts, certifications, organizations, events, testimonials, experience, skills };
