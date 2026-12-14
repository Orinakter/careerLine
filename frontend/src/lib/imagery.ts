export interface Artwork {
  src: string;
  width: number;
  height: number;
  alt: string;
}

/**
 * Locally hosted, royalty-free photography (Pexels License).
 * See ASSET_CREDITS.md for sources and attribution details.
 */
export const artwork = {
  heroTeam: {
    src: '/images/hero/hero-team-collaboration.webp',
    width: 1200,
    height: 1500,
    alt: 'A diverse team talking through ideas around a table in a bright studio',
  },
  remoteWork: {
    src: '/images/editorial/remote-work-focus.webp',
    width: 1400,
    height: 1050,
    alt: 'A person working on a laptop from a calm, sunlit living room',
  },
  teamMeeting: {
    src: '/images/editorial/team-meeting.webp',
    width: 1600,
    height: 1000,
    alt: 'Colleagues collaborating around a long table in a modern meeting room',
  },
  interview: {
    src: '/images/editorial/interview-conversation.webp',
    width: 1200,
    height: 900,
    alt: 'Two professionals taking notes during a one-to-one conversation',
  },
  recruiterTeam: {
    src: '/images/team/recruiter-team.webp',
    width: 1400,
    height: 1050,
    alt: 'A hiring team celebrating a decision together over a shared table',
  },
  authWorkspace: {
    src: '/images/auth/auth-workspace.webp',
    width: 1200,
    height: 1500,
    alt: 'A bright open-plan office with plants and natural light',
  },
} satisfies Record<string, Artwork>;

/**
 * Representative workplace photography used for company cards and covers.
 * These are neutral stock images, not verified photography of the companies.
 */
const companyCovers: Artwork[] = [
  {
    src: '/images/companies/company-workshop.webp',
    width: 1200,
    height: 750,
    alt: 'A team sketching ideas together in a bright workshop space',
  },
  {
    src: '/images/companies/company-strategy.webp',
    width: 1200,
    height: 750,
    alt: 'Colleagues reviewing charts and notes during a strategy session',
  },
  {
    src: '/images/companies/company-roundtable.webp',
    width: 1200,
    height: 750,
    alt: 'A group working through plans around a round table',
  },
  {
    src: '/images/companies/company-one-on-one.webp',
    width: 1200,
    height: 750,
    alt: 'Two people in conversation at a table beside a city window',
  },
  {
    src: '/images/companies/company-studio-desk.webp',
    width: 1200,
    height: 750,
    alt: 'An overhead view of a focused desk setup with notes and a laptop',
  },
  {
    src: '/images/companies/company-teamwork.webp',
    width: 1200,
    height: 750,
    alt: 'A small team talking through work around a shared desk',
  },
];

export function getCompanyCover(companyId: string, variant = 0): Artwork {
  let hash = 0;
  for (let index = 0; index < companyId.length; index += 1) {
    hash = (hash * 31 + companyId.charCodeAt(index)) >>> 0;
  }
  return companyCovers[(hash + variant) % companyCovers.length];
}

export const representativeImageNote =
  'Workplace photography is licensed stock imagery, not verified photography of this company.';
