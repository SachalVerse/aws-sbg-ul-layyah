import React, { Suspense } from 'react';
import { getPublicSiteData } from '@/src/lib/public-cms';
import { UOL_PHOTOS, resolveUolImage } from '@/src/lib/uol-media';
import ContactPageClient from './ContactPageClient';

export const dynamic = 'force-dynamic';

export default async function ContactPage() {
  const bundle = await getPublicSiteData();
  const heroBg = resolveUolImage(
    bundle.imageOverrides['Contact|Hero background'],
    UOL_PHOTOS.cohortBanner.url
  );

  return (
    <Suspense fallback={<div className="sbg-section">Loading Contact Hub...</div>}>
      <ContactPageClient contact={bundle.cms.contact} heroBg={heroBg} />
    </Suspense>
  );
}
