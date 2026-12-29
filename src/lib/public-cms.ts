import sql from '@/src/lib/db';
import { getPaymentWhatsAppSettings, PaymentWhatsAppSettings } from '@/src/lib/whatsapp';
import { UOL_PHOTOS, hasValidMemberPhoto, resolveUolImage } from '@/src/lib/uol-media';

export interface AgendaItem {
  id: string;
  time: string;
  title: string;
  speaker: string;
  track: string;
  badge: 'Keynote' | 'Hands-On Lab' | 'Panel' | 'Break' | 'Networking' | 'Workshop';
}

export interface SponsorsCms {
  titleSponsorName: string;
  titleSponsorTier: string;
  titleSponsorDescription: string;
  titleSponsorUrl: string;
  partners: string[];
  showChiefGuest: boolean;
  chiefGuestName: string;
  chiefGuestRole: string;
  chiefGuestOrg: string;
  chiefGuestBio: string;
  chiefGuestImage: string;
}

export interface ContactCms {
  email: string;
  whatsapp: string;
  venue: string;
  city: string;
  linkedinUrl: string;
  instagramUrl: string;
  githubUrl: string;
  meetupUrl: string;
  heroTagline: string;
}

export interface RegistrationControlCms {
  isOpen: boolean;
  openButtonLabel: string;
  closedButtonLabel: string;
  closedMessage: string;
  heroBackgroundUrl: string;
}

export interface SiteCmsData {
  agenda: AgendaItem[];
  sponsors: SponsorsCms;
  contact: ContactCms;
  registration: RegistrationControlCms;
}

export const DEFAULT_SITE_CMS: SiteCmsData = {
  agenda: [
    {
      id: 'ag-1',
      time: '09:30 AM – 10:00 AM',
      title: 'Builder Check-In, QR Pass Scan & Welcome Networking',
      speaker: 'Core Guild Operations Team',
      track: 'HEC Smart Seminar Hall',
      badge: 'Networking',
    },
    {
      id: 'ag-2',
      time: '10:00 AM – 10:35 AM',
      title: 'Opening Address: AWS Student Builder Group & Computing Vision at UoL',
      speaker: 'Prof. Dr. Abdul Qayoom & Chapter Lead',
      track: 'University of Layyah Podium',
      badge: 'Keynote',
    },
    {
      id: 'ag-3',
      time: '10:40 AM – 12:10 PM',
      title: 'Technical Workshop: Building AI Applications with Amazon Bedrock',
      speaker: 'Mr. Saif ur Rahman · AWS & AI Speaker',
      track: 'HEC Smart Room (Live VS Code Lab)',
      badge: 'Hands-On Lab',
    },
    {
      id: 'ag-4',
      time: '12:15 PM – 01:00 PM',
      title: 'Deploying Serverless Cloud Backends with AWS Lambda, S3 & API Gateway',
      speaker: 'UoL Cloud & Platform Track Leads',
      track: 'CS & IT Computing Lab',
      badge: 'Workshop',
    },
    {
      id: 'ag-5',
      time: '01:00 PM – 01:45 PM',
      title: 'Networking Sunday Panel: AWS Certifications, 50% Vouchers & Regional Tech Careers',
      speaker: 'AWS Community Mentors & Core Guild',
      track: 'HEC Smart Seminar Hall',
      badge: 'Panel',
    },
    {
      id: 'ag-6',
      time: '01:45 PM – 02:30 PM',
      title: 'Guest Shield Ceremony, Group Cohort Photo & Certificate Distribution',
      speaker: 'Faculty of Computing & Engineering · UoL',
      track: 'University of Layyah Main Steps',
      badge: 'Networking',
    },
  ],
  sponsors: {
    titleSponsorName: 'Amazon Web Services (AWS) Student Community',
    titleSponsorTier: 'Official Global Cloud Ecosystem',
    titleSponsorDescription:
      'Empowering student builders at the University of Layyah through AWS Student Builder Groups, Amazon Bedrock workshops, cloud learning pathways, and 50% certification exam voucher grants.',
    titleSponsorUrl: 'https://builder.aws.com',
    partners: [
      'Faculty of Computing & Engineering · UoL',
      'Department of Computer Science · UoL',
      'Department of Information Technology · UoL',
      'AWS Community Pakistan',
      'AWS Student Builder Group — UL',
      'ORIC · University of Layyah',
    ],
    showChiefGuest: true,
    chiefGuestName: 'Prof. Dr. Abdul Qayoom',
    chiefGuestRole: 'Academic Patron & Guest of Honour',
    chiefGuestOrg: 'Faculty of Computing & Engineering · University of Layyah',
    chiefGuestBio:
      'Supporting hands-on cloud computing laboratories, visiting AWS industry speakers, and global certification pathways for undergraduate engineers across Layyah and South Punjab.',
    chiefGuestImage: UOL_PHOTOS.facultyPatronage.url,
  },
  contact: {
    email: 'infosachalsultan@gmail.com',
    whatsapp: '+92 344 0442160',
    venue: 'Faculty of Computing & Engineering, HEC Smart Seminar Hall',
    city: 'University of Layyah, Punjab, Pakistan',
    linkedinUrl: 'https://www.linkedin.com',
    instagramUrl: 'https://www.instagram.com',
    githubUrl: 'https://github.com',
    meetupUrl: 'https://builder.aws.com',
    heroTagline:
      'Official student-led AWS & Generative AI hub — hands-on cloud labs, certifications, and global careers.',
  },
  registration: {
    isOpen: true,
    openButtonLabel: 'Register Now',
    closedButtonLabel: 'Registration Closed',
    closedMessage:
      'Registration for this session is currently closed. Message our University of Layyah chapter WhatsApp helpdesk for upcoming workshop announcements.',
    heroBackgroundUrl: UOL_PHOTOS.cohortBanner.url,
  },
};

export async function getSiteCms(): Promise<SiteCmsData> {
  try {
    const rows = await sql`
      SELECT value FROM site_content WHERE key = 'public_site_cms' LIMIT 1
    `;
    if (rows.length > 0 && rows[0].value) {
      const parsed = JSON.parse(rows[0].value);
      const mergedSponsors: SponsorsCms = {
        ...DEFAULT_SITE_CMS.sponsors,
        ...(parsed.sponsors || {}),
        partners:
          Array.isArray(parsed.sponsors?.partners) && parsed.sponsors.partners.length > 0
            ? parsed.sponsors.partners
            : DEFAULT_SITE_CMS.sponsors.partners,
      };
      mergedSponsors.chiefGuestImage = resolveUolImage(
        mergedSponsors.chiefGuestImage,
        UOL_PHOTOS.facultyPatronage.url
      );

      const mergedRegistration: RegistrationControlCms = {
        ...DEFAULT_SITE_CMS.registration,
        ...(parsed.registration || {}),
      };
      if (mergedRegistration.openButtonLabel === 'Reserve Workshop Seat →') {
        mergedRegistration.openButtonLabel = 'Register Now';
      }
      mergedRegistration.heroBackgroundUrl = resolveUolImage(
        mergedRegistration.heroBackgroundUrl,
        UOL_PHOTOS.cohortBanner.url
      );

      const mergedContact: ContactCms = {
        ...DEFAULT_SITE_CMS.contact,
        ...(parsed.contact || {}),
      };
      if (
        mergedContact.heroTagline?.startsWith(
          'Organized with the Faculty of Computing & Engineering'
        ) ||
        mergedContact.heroTagline?.startsWith(
          'Empowering students, developers, and researchers across South Punjab'
        )
      ) {
        mergedContact.heroTagline = DEFAULT_SITE_CMS.contact.heroTagline;
      }

      return {
        agenda:
          Array.isArray(parsed.agenda) && parsed.agenda.length > 0
            ? parsed.agenda
            : DEFAULT_SITE_CMS.agenda,
        sponsors: mergedSponsors,
        contact: mergedContact,
        registration: mergedRegistration,
      };
    }
  } catch (err) {
    console.warn('[CMS] Falling back to DEFAULT_SITE_CMS:', err);
  }
  return DEFAULT_SITE_CMS;
}

export async function saveSiteCms(partial: Partial<SiteCmsData>): Promise<SiteCmsData> {
  const current = await getSiteCms();
  const merged: SiteCmsData = {
    agenda: partial.agenda !== undefined ? partial.agenda : current.agenda,
    sponsors: partial.sponsors ? { ...current.sponsors, ...partial.sponsors } : current.sponsors,
    contact: partial.contact ? { ...current.contact, ...partial.contact } : current.contact,
    registration: partial.registration
      ? { ...current.registration, ...partial.registration }
      : current.registration,
  };

  const jsonVal = JSON.stringify(merged);
  const existing = await sql`SELECT id FROM site_content WHERE key = 'public_site_cms' LIMIT 1`;
  if (existing.length > 0) {
    await sql`
      UPDATE site_content
      SET value = ${jsonVal}, updated_at = NOW()
      WHERE key = 'public_site_cms'
    `;
  } else {
    await sql`
      INSERT INTO site_content (section, key, value, created_at, updated_at)
      VALUES ('cms', 'public_site_cms', ${jsonVal}, NOW(), NOW())
    `;
  }
  return merged;
}

export interface PublicEventItem {
  id: string;
  title: string;
  description: string;
  date: string;
  startTime: string;
  endTime: string;
  venue: string;
  category: string;
  status: string;
  maxAttendees: number;
  registeredCount: number;
  registrationFee: number;
  imageUrl: string;
  instructions: string;
}

export interface PublicTeamMember {
  id: string;
  name: string;
  role: string;
  category: string;
  bgColor: string;
  imageUrl: string;
  bio: string;
  linkedin: string;
  github: string;
  isLeader: boolean;
  displayOrder: number;
}

export interface PublicHeroSlide {
  id: number;
  imageUrl: string;
  title: string;
  description: string;
  order: number;
}

export interface PublicNewsItem {
  id: string;
  title: string;
  content: string;
  publishDate: string;
}

export interface PublicSiteBundle {
  cms: SiteCmsData;
  paymentSettings: PaymentWhatsAppSettings;
  events: PublicEventItem[];
  featuredEvent: PublicEventItem;
  heroSlides: PublicHeroSlide[];
  teamMembers: PublicTeamMember[];
  news: PublicNewsItem[];
  imageOverrides: Record<string, string>;
  voucherStats: { total: number; available: number };
  totalRegistrations: number;
}

const DEFAULT_EVENT_PHOTOS = [
  UOL_PHOTOS.cohortBanner.url,
  UOL_PHOTOS.speakerAward.url,
  UOL_PHOTOS.podiumKeynote.url,
  UOL_PHOTOS.coreGuildTeam.url,
];

export async function getPublicSiteData(): Promise<PublicSiteBundle> {
  const [
    cms,
    paymentSettings,
    eventRows,
    heroRows,
    teamRows,
    newsRows,
    overrideRows,
    voucherRows,
  ] = await Promise.all([
    getSiteCms(),
    getPaymentWhatsAppSettings(),
    sql`
      SELECT
        e.id, e.title, e.description, e.date, e.start_time, e.end_time,
        e.venue, e.location, e.category, e.type, e.status,
        e.max_attendees, e.registration_fee, e.image_url, e.instructions,
        COUNT(r.id) FILTER (WHERE r.approval_status != 'Rejected') AS reg_count
      FROM events e
      LEFT JOIN event_registrations r ON e.id = r.event_id
      GROUP BY e.id
      ORDER BY
        CASE WHEN e.status IN ('Registration Open', 'Published') THEN 0 ELSE 1 END,
        e.date ASC,
        e.created_at DESC
    `.catch(() => []),
    sql`
      SELECT id, image_url, title, description, slide_order
      FROM hero_slides
      WHERE active = TRUE
      ORDER BY slide_order ASC
    `.catch(() => []),
    sql`
      SELECT
        id, name, role, dept, bio, photo_url, image_url,
        github, linkedin, bg_color, category, is_leader, is_lead,
        COALESCE(display_order, sort_order, 99) AS ord
      FROM team_members
      ORDER BY COALESCE(is_leader, is_lead, FALSE) DESC, COALESCE(display_order, sort_order, 99) ASC, id ASC
    `.catch(() => []),
    sql`
      SELECT id, title, content, created_at
      FROM news
      WHERE published = TRUE
      ORDER BY created_at DESC
      LIMIT 8
    `.catch(() => []),
    sql`
      SELECT key, cloudinary_url FROM image_overrides
    `.catch(() => []),
    sql`
      SELECT
        COUNT(*) AS total,
        COUNT(*) FILTER (WHERE status = 'Available') AS available
      FROM vouchers
    `.catch(() => [{ total: 0, available: 0 }]),
  ]);

  const imageOverrides: Record<string, string> = {};
  for (const r of overrideRows as any[]) {
    if (r.key && r.cloudinary_url) {
      imageOverrides[r.key] = resolveUolImage(r.cloudinary_url, UOL_PHOTOS.cohortBanner.url);
    }
  }

  const events: PublicEventItem[] = (eventRows as any[]).map((e, idx) => ({
    id: String(e.id),
    title: e.title || 'AWS Cloud & AI Builders Workshop',
    description:
      e.description ||
      'Hands-on Amazon Web Services workshop covering cloud architecture, serverless APIs, and Amazon Bedrock AI deployment.',
    date: e.date ? new Date(e.date).toISOString() : new Date().toISOString(),
    startTime: e.start_time || '09:30 AM',
    endTime: e.end_time || '02:30 PM',
    venue: e.venue || e.location || 'HEC Smart Seminar Hall, University of Layyah',
    category: (e.category || e.type || 'WORKSHOP').toUpperCase(),
    status: e.status || 'Registration Open',
    maxAttendees: Number(e.max_attendees || 120),
    registeredCount: Number(e.reg_count || 0),
    registrationFee:
      e.registration_fee !== null && e.registration_fee !== undefined
        ? Number(e.registration_fee)
        : paymentSettings.defaultRegistrationFee,
    imageUrl: resolveUolImage(
      e.image_url,
      DEFAULT_EVENT_PHOTOS[idx % DEFAULT_EVENT_PHOTOS.length]
    ),
    instructions:
      e.instructions ||
      'Bring your University of Layyah ID or CNIC and present your verified QR pass at check-in.',
  }));

  const featuredEvent: PublicEventItem =
    events[0] || {
      id: 'event-1',
      title: 'AWS Cloud & Generative AI Builders Workshop',
      description:
        'Hands-on technical workshop organized by the Faculty of Computing & Engineering and AWS Student Builder Group — University of Layyah.',
      date: new Date(Date.now() + 14 * 86400000).toISOString(),
      startTime: '09:30 AM',
      endTime: '02:30 PM',
      venue: 'HEC Smart Seminar Hall, University of Layyah',
      category: 'WORKSHOP',
      status: 'Registration Open',
      maxAttendees: 120,
      registeredCount: 0,
      registrationFee: paymentSettings.defaultRegistrationFee || 500,
      imageUrl: UOL_PHOTOS.cohortBanner.url,
      instructions: 'Present your verified digital QR admission pass at the seminar hall desk.',
    };

  const heroSlides: PublicHeroSlide[] =
    (heroRows as any[]).length > 0
      ? (heroRows as any[]).map((s, idx) => ({
          id: Number(s.id || idx + 1),
          imageUrl: resolveUolImage(
            s.image_url,
            DEFAULT_EVENT_PHOTOS[idx % DEFAULT_EVENT_PHOTOS.length]
          ),
          title: s.title || UOL_PHOTOS.cohortBanner.title,
          description: s.description || UOL_PHOTOS.cohortBanner.caption,
          order: Number(s.slide_order ?? idx),
        }))
      : [
          {
            id: 1,
            imageUrl: UOL_PHOTOS.cohortBanner.url,
            title: UOL_PHOTOS.cohortBanner.title,
            description: UOL_PHOTOS.cohortBanner.caption,
            order: 0,
          },
          {
            id: 2,
            imageUrl: UOL_PHOTOS.podiumKeynote.url,
            title: UOL_PHOTOS.podiumKeynote.title,
            description: UOL_PHOTOS.podiumKeynote.caption,
            order: 1,
          },
          {
            id: 3,
            imageUrl: UOL_PHOTOS.coreGuildTeam.url,
            title: UOL_PHOTOS.coreGuildTeam.title,
            description: UOL_PHOTOS.coreGuildTeam.caption,
            order: 2,
          },
          {
            id: 4,
            imageUrl: UOL_PHOTOS.speakerAward.url,
            title: UOL_PHOTOS.speakerAward.title,
            description: UOL_PHOTOS.speakerAward.caption,
            order: 3,
          },
        ];

  const ACCENT_PALETTE = ['#9b59f5', '#ff9900', '#14b8a6', '#38bdf8', '#a855f7', '#ec4899'];

  const teamMembers: PublicTeamMember[] = (teamRows as any[])
    .filter((m) => {
      const name = String(m.name || '').trim();
      const role = String(m.role || '').trim();
      return name.length >= 2 && role.length >= 2;
    })
    .map((m, idx) => {
      const candidateImg = String(m.image_url || m.photo_url || '').trim();
      const cleanImg = hasValidMemberPhoto(candidateImg) ? candidateImg : '';
      return {
        id: String(m.id),
        name: m.name,
        role: m.role,
        category: m.category || (m.is_leader || m.is_lead ? 'Leadership' : 'Cloud'),
        bgColor: m.bg_color || ACCENT_PALETTE[idx % ACCENT_PALETTE.length],
        imageUrl: cleanImg,
        bio:
          m.bio ||
          `${m.role} driving hands-on AWS cloud labs, technical mentorship, and community workshops at University of Layyah.`,
        linkedin: m.linkedin || '',
        github: m.github || '',
        isLeader: Boolean(m.is_leader || m.is_lead),
        displayOrder: Number(m.ord ?? idx + 1),
      };
    });

  const news: PublicNewsItem[] = (newsRows as any[]).map((n) => ({
    id: String(n.id),
    title: n.title,
    content: n.content,
    publishDate: n.created_at ? new Date(n.created_at).toISOString() : new Date().toISOString(),
  }));

  const totalRegistrations = events.reduce((acc, ev) => acc + ev.registeredCount, 0);

  return {
    cms,
    paymentSettings,
    events,
    featuredEvent,
    heroSlides,
    teamMembers,
    news,
    imageOverrides,
    voucherStats: {
      total: Number((voucherRows as any[])[0]?.total || 0),
      available: Number((voucherRows as any[])[0]?.available || 0),
    },
    totalRegistrations,
  };
}
