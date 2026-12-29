import React from 'react';
import { getPublicSiteData } from '@/src/lib/public-cms';
import { UOL_PHOTOS, resolveUolImage } from '@/src/lib/uol-media';
import EventsPageClient from './EventsPageClient';

export const dynamic = 'force-dynamic';

export default async function EventsPage() {
  const bundle = await getPublicSiteData();
  const heroBg = resolveUolImage(
    bundle.imageOverrides['Events|Hero background'],
    UOL_PHOTOS.speakerAward.url
  );

  return (
    <EventsPageClient
      events={bundle.events}
      agenda={bundle.cms.agenda}
      news={bundle.news}
      heroBg={heroBg}
      registration={bundle.cms.registration}
    />
  );
}
