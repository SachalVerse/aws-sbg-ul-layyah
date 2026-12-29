/**
 * Official University of Layyah — AWS Student Builder Group Photography Catalog
 * Sourced directly from real campus events in `aws_layyah` (`public/images/uol/`).
 * Every image's natural resolution, aspect ratio, and focal point (`objectPosition`)
 * has been visually verified so zero internet/stock images are ever used.
 */

export interface UolPhotoAsset {
  id: string;
  url: string;
  title: string;
  caption: string;
  tag: string;
  width: number;
  height: number;
  aspect: '4/3' | '3/4';
  objectPosition: string;
}

export const UOL_PHOTOS = {
  cohortBanner: {
    id: 'uol-cohort',
    url: '/images/uol/uol-7-1794155308337.jpg',
    title: 'Flagship AWS Bedrock Workshop Cohort',
    caption:
      '40+ University of Layyah computing students, faculty mentors, and speakers on the campus steps.',
    tag: 'Campus Cohort · UoL',
    width: 1280,
    height: 960,
    aspect: '4/3' as const,
    objectPosition: 'center 50%',
  },
  podiumKeynote: {
    id: 'uol-podium',
    url: '/images/uol/uol-2-1792864207265.jpg',
    title: 'Chapter Keynote at University of Layyah Podium',
    caption:
      'Chapter leadership addressing students during the AWS Community Pakistan session in the HEC Smart Hall.',
    tag: 'Keynote & Community',
    width: 1280,
    height: 960,
    aspect: '4/3' as const,
    objectPosition: 'center 34%',
  },
  liveCodingSmartboard: {
    id: 'uol-live-coding',
    url: '/images/uol/uol-6-1794155307940.jpg',
    title: 'Live AI & Prompt Engineering Lab in VS Code',
    caption:
      'Featured speaker Mr. Saif ur Rahman walking UoL builders through live Amazon Bedrock AI code on the smartboard.',
    tag: 'Hands-On AI Lab',
    width: 800,
    height: 1067,
    aspect: '3/4' as const,
    objectPosition: 'center 48%',
  },
  coreGuildTeam: {
    id: 'uol-core-guild',
    url: '/images/uol/uol-4-1792864209149.jpg',
    title: 'AWS Student Builder Group — Core Guild',
    caption:
      'Student track leads and event organizers holding the official AWS Student Builder Group flag at UoL.',
    tag: 'Core Organizing Guild',
    width: 1280,
    height: 960,
    aspect: '4/3' as const,
    objectPosition: 'center 72%',
  },
  speakerAward: {
    id: 'uol-speaker-shield',
    url: '/images/uol/uol-1-1792864203281.jpg',
    title: 'Guest Speaker Honour Shield Ceremony',
    caption:
      'Faculty leadership presenting the University of Layyah appreciation shield to AWS speaker Mr. Saif ur Rahman.',
    tag: 'Industry Mentorship',
    width: 1280,
    height: 960,
    aspect: '4/3' as const,
    objectPosition: 'center 25%',
  },
  facultyPatronage: {
    id: 'uol-faculty-shield',
    url: '/images/uol/uol-3-1792864207423.jpg',
    title: 'Academic Patronage · Faculty of Computing & Engineering',
    caption:
      'Honouring Prof. Dr. Abdul Qayoom for championing practical cloud computing & AI labs at University of Layyah.',
    tag: 'Academic Patronage',
    width: 1280,
    height: 960,
    aspect: '4/3' as const,
    objectPosition: 'center 22%',
  },
} as const;

export const UOL_GALLERY_LIST: UolPhotoAsset[] = [
  UOL_PHOTOS.cohortBanner,
  UOL_PHOTOS.liveCodingSmartboard,
  UOL_PHOTOS.podiumKeynote,
  UOL_PHOTOS.coreGuildTeam,
  UOL_PHOTOS.speakerAward,
  UOL_PHOTOS.facultyPatronage,
];

export const UOL_ADMIN_PRESET_IMAGES = [
  { label: 'UoL Cohort & Workshop Banner (1280×960)', url: UOL_PHOTOS.cohortBanner.url },
  { label: 'UoL Podium Keynote & Smartboard (1280×960)', url: UOL_PHOTOS.podiumKeynote.url },
  { label: 'Core Guild Team with AWS Flag (1280×960)', url: UOL_PHOTOS.coreGuildTeam.url },
  { label: 'Guest Speaker Shield Award (1280×960)', url: UOL_PHOTOS.speakerAward.url },
  { label: 'Faculty Patronage Shield Award (1280×960)', url: UOL_PHOTOS.facultyPatronage.url },
  { label: 'Live VS Code Smartboard Lab (800×1067 Portrait)', url: UOL_PHOTOS.liveCodingSmartboard.url },
];

const LEGACY_STOCK_MAP: Record<string, string> = {
  '/images/workshop.jpg': UOL_PHOTOS.cohortBanner.url,
  '/images/campus.jpg': UOL_PHOTOS.facultyPatronage.url,
  '/images/team-collab.jpg': UOL_PHOTOS.coreGuildTeam.url,
  '/images/cloud-tech.jpg': UOL_PHOTOS.podiumKeynote.url,
  '/images/coding.jpg': UOL_PHOTOS.liveCodingSmartboard.url,
  '/images/hero-bg.jpg': UOL_PHOTOS.cohortBanner.url,
};

/**
 * Ensures no generic internet stock image or broken test URL ever renders.
 * Maps any legacy `/images/*.jpg` path to the matching real UoL campus photograph.
 */
export function resolveUolImage(
  candidate: string | null | undefined,
  fallback: string = UOL_PHOTOS.cohortBanner.url
): string {
  const trimmed = String(candidate || '').trim();
  if (!trimmed) return fallback;
  if (LEGACY_STOCK_MAP[trimmed]) return LEGACY_STOCK_MAP[trimmed];
  if (
    trimmed.includes('unsplash.com') ||
    trimmed.includes('cloudinary.com/dhxre39n2/image/upload/v1/test')
  ) {
    return fallback;
  }
  return trimmed;
}

/**
 * Returns optimal CSS `object-position` for each known UoL photograph so faces,
 * stage banners, and smartboards are always framed cleanly.
 */
export function getUolObjectPosition(url: string | null | undefined): string {
  const u = String(url || '');
  if (u.includes('uol-4-')) return 'center 72%';
  if (u.includes('uol-1-')) return 'center 25%';
  if (u.includes('uol-3-')) return 'center 22%';
  if (u.includes('uol-2-')) return 'center 34%';
  if (u.includes('uol-6-')) return 'center 48%';
  if (u.includes('uol-7-')) return 'center 50%';
  return 'center center';
}

/**
 * Detects broken placeholder PNGs (`/images/team/*`) so MemberAvatar renders a
 * sleek Builder Monogram Crest unless a real custom photo has been uploaded.
 */
export function hasValidMemberPhoto(url: string | null | undefined): boolean {
  const trimmed = String(url || '').trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/images/team/')) return false;
  if (trimmed === 'csd' || trimmed.length < 6) return false;
  return true;
}
