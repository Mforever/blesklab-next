import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/admin/auth';
import { triggerDeploy } from '@/lib/content/storage';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST() {
  if (!(await getAdminSession())) {
    return NextResponse.json({ success: false, error: 'Требуется авторизация' }, { status: 401 });
  }
  const result = await triggerDeploy();
  return NextResponse.json({ success: result.triggered, ...result });
}
