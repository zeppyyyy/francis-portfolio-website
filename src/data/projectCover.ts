// How a project's cover picture is shown. One rule, used everywhere a cover appears (the Projects list, the case study, the landing graph's card).
//
// A WHITE logo (white on transparent, saved in /images/project_logos with "white" in its file name) can only be seen on a dark panel, so it is shown
// whole and centred on one. Any other picture, including a colour logo that has its own background, simply fills the space like a screenshot.
const DEFAULT_LOGO_PANEL = '#000000';

export const isWhiteLogo = (cover?: string | null): boolean => Boolean(cover && cover.includes('/project_logos/') && /white/i.test(cover));

/** The colour behind a white logo: the project's own `coverBg` if it has one, else near-black. Other pictures get no panel colour. */
export const logoPanelColor = (cover?: string | null, coverBg?: string | null): string | undefined =>
  isWhiteLogo(cover) ? (coverBg || DEFAULT_LOGO_PANEL) : undefined;
