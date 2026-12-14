// The links shown as icons (the sidebar and the Contact page). A link appears only when its address is set in site.json.
// GitHub is the official mark from simple-icons. LinkedIn is no longer in that set, so it is Phosphor's solid LinkedIn logo.
import { readFileSync } from 'node:fs';
import { siGithub } from 'simple-icons';
import { profile } from './profile';

const phosphor = (file: string) =>
  readFileSync(`node_modules/@phosphor-icons/core/assets/fill/${file}.svg`, 'utf8').replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>[\s\S]*$/, '');

export type SocialLink = { label: string; href: string; viewBox: string; path?: string; inner?: string; shrink: number };

export const socialLinks: SocialLink[] = [
  profile.links.github && { label: 'GitHub', href: profile.links.github, viewBox: '0 0 24 24', path: siGithub.path, shrink: 2 },
  profile.links.linkedin && { label: 'LinkedIn', href: profile.links.linkedin, viewBox: '0 0 256 256', inner: phosphor('linkedin-logo-fill'), shrink: 0 },
].filter(Boolean) as SocialLink[];
