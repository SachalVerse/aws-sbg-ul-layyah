import React from 'react';
import { getPublicSiteData } from '@/src/lib/public-cms';
import LandingPageClient from './_components/LandingPageClient';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const bundle = await getPublicSiteData();
  return <LandingPageClient bundle={bundle} />;
}
