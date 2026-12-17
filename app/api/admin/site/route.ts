import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getSiteSettings, saveSiteSettings } from '@/lib/content/repository';
import { triggerDeploy } from '@/lib/content/storage';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return NextResponse.json({ success: true, settings: getSiteSettings() });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message || 'Ошибка чтения настроек' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Некорректный JSON' }, { status: 400 });
  }

  const raw = (body as { settings?: unknown })?.settings ?? body;
  try {
    const settings = await saveSiteSettings(raw, 'content(site): обновить настройки сайта');
    revalidatePath('/', 'layout');
    const deploy = process.env.ADMIN_AUTO_DEPLOY === 'false'
      ? { triggered: false, message: 'Автодеплой отключён' }
      : await triggerDeploy();
    return NextResponse.json({ success: true, settings, deploy });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: 'Проверьте поля настроек',
          details: error.issues.map((issue) => ({
            path: issue.path.join('.'),
            message: issue.message,
          })),
        },
        { status: 400 }
      );
    }
    console.error('[admin] Ошибка сохранения настроек сайта:', error);
    return NextResponse.json(
      { success: false, error: (error as Error).message || 'Ошибка сохранения' },
      { status: 500 }
    );
  }
}
