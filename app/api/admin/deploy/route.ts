import { NextResponse } from 'next/server';
import { triggerDeploy } from '@/lib/content/storage';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST() {
  const result = await triggerDeploy();
  return NextResponse.json({ success: result.triggered, ...result });
}
