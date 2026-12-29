import React from 'react';
import { getPublicSiteData } from '@/src/lib/public-cms';
import { UOL_PHOTOS, resolveUolImage } from '@/src/lib/uol-media';
import TeamPageClient from './TeamPageClient';

export const dynamic = 'force-dynamic';

export default async function TeamPage() {
  const bundle = await getPublicSiteData();
  const heroBg = resolveUolImage(
    bundle.imageOverrides['Team|Hero background'],
    UOL_PHOTOS.coreGuildTeam.url
  );

  return <TeamPageClient members={bundle.teamMembers} heroBg={heroBg} />;
}
