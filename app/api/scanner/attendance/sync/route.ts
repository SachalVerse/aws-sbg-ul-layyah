import { NextRequest } from 'next/server';
import { POST as syncPost } from '@/app/api/scanner/sync/route';

export async function POST(request: NextRequest) {
  return syncPost(request);
}
