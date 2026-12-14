import site from './site.json';

// Identity and links come from site.json, which the local admin edits (npm run admin > Site details).
// A blank or missing value becomes null, and the page then shows a TODO marker instead.
type Site = { name?: string; title?: string; statement?: string; email?: string; resume?: string; github?: string; linkedin?: string; availability?: string; formEndpoint?: string; turnstileSiteKey?: string };
const s = site as Site;
const clean = (v?: string | null) => (v && v.trim() ? v.trim() : null);

export const profile = {
  name: s.name ?? 'Francis Robles',
  title: s.title ?? 'Fullstack engineer',
  statement: clean(s.statement), // one specific sentence about what you build and the result it produces
  email: s.email ?? '',
  links: {
    resume: clean(s.resume), // e.g. '/resume.pdf' (the admin saves the file in /public)
    github: clean(s.github),
    linkedin: clean(s.linkedin),
  },
  availability: clean(s.availability), // e.g. 'Open to full-time roles'
  formEndpoint: clean(s.formEndpoint), // Formspree/Web3Forms URL; the contact form stays disabled until set
  turnstileSiteKey: clean(s.turnstileSiteKey), // Cloudflare Turnstile site key
};

export const nav = [
  { href: '/work', label: 'Projects', icon: 'briefcase' },
  { href: '/stack', label: 'Stack', icon: 'stack' },
  { href: '/lab', label: 'Lab', icon: 'flask' },
  { href: '/about', label: 'About', icon: 'user' },
  { href: '/off-the-keyboard', label: 'Off the keyboard', icon: 'mountains' },
  { href: '/credentials', label: 'Certifications', icon: 'certificate' },
  { href: '/leadership', label: 'Leadership', icon: 'users' },
  { href: '/writing', label: 'Writing', icon: 'pencil-simple-line' },
  { href: '/contact', label: 'Contact', icon: 'envelope-simple' },
];

export const lensOptions = [
  { id: 'all', label: 'All' },
  { id: 'software', label: 'Software' },
  { id: 'ai', label: 'AI' },
  { id: 'ml', label: 'ML' },
  { id: 'cloud', label: 'Cloud' },
];
