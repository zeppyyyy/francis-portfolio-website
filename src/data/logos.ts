// Finding the logo for a technology or a provider. Used by the Stack page's icons and by the landing graph's cards, so both agree.
import * as simple from 'simple-icons';

type SimpleIcon = { path: string; title: string; hex: string };

// AWS has no logo in the icon library, so it is two files in /public/logos: dark text for light mode, white text for dark mode.
export const AWS_LOGOS = { onLight: '/logos/AWSLOGOBLACK.png', onDark: '/logos/AWSLOGOWHITE.png' };
export const PEARSON_LOGO = '/logos/pearsonlogo.png';
export const isAws = (name: string) => /^(aws|amazon web services)$/i.test(name.trim());

// Names that differ from the icon library's: Vue -> Vue.js, HTML -> HTML5, Tailwind -> Tailwind CSS. CUDA uses NVIDIA's mark.
const alias: Record<string, string> = { vue: 'vuedotjs', html: 'html5', tailwind: 'tailwindcss', cuda: 'nvidia' };

/** The icon-library entry for a technology name ("Vue", "C++", "Node.js"...), or undefined when there is none. */
export function simpleIconFor(name: string): SimpleIcon | undefined {
  const plain = name.toLowerCase().replace(/\+/g, 'plus').replace(/\./g, 'dot').replace(/&/g, 'and').replace(/[^a-z0-9]/g, '');
  const slug = alias[plain] ?? plain;
  return slug ? (simple as unknown as Record<string, SimpleIcon>)['si' + slug[0].toUpperCase() + slug.slice(1)] : undefined;
}
