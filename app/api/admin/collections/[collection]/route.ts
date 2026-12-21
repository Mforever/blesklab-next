import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getAdminSession } from '@/lib/admin/auth';
import {
  COLLECTION_FILE,
  makeId,
  slugify,
  type CollectionName,
} from '@/lib/content/schemas';
import {
  deleteCollectionItem,
  getCollectionForAdmin,
  saveCollectionItem,
} from '@/lib/content/repository';
import { triggerDeploy } from '@/lib/content/storage';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const COLLECTIONS = Object.keys(COLLECTION_FILE) as CollectionName[];

function isCollection(value: string): value is CollectionName {
  return (COLLECTIONS as string[]).includes(value);
}

function parseCollection(value: string): CollectionName | null {
  return isCollection(value) ? value : null;
}

function unauthorized() {
  return NextResponse.json({ success: false, error: 'Требуется авторизация' }, { status: 401 });
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ collection: string }> }
) {
  if (!(await getAdminSession())) return unauthorized();
  const { collection } = await params;
  const name = parseCollection(collection);
  if (!name) {
    return NextResponse.json({ success: false, error: 'Неизвестная коллекция' }, { status: 404 });
  }
  return NextResponse.json({ success: true, items: getCollectionForAdmin(name) });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ collection: string }> }
) {
  if (!(await getAdminSession())) return unauthorized();
  const { collection } = await params;
  const name = parseCollection(collection);
  if (!name) {
    return NextResponse.json({ success: false, error: 'Неизвестная коллекция' }, { status: 404 });
  }

  let raw: Record<string, unknown>;
  try {
    const body = await request.json();
    raw = (body?.item ?? body) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ success: false, error: 'Некорректный JSON' }, { status: 400 });
  }

  if (!raw || typeof raw !== 'object') {
    return NextResponse.json({ success: false, error: 'Некорректные данные' }, { status: 400 });
  }

  const now = new Date().toISOString();
  const item = { ...raw };

  // Общие значения по умолчанию для новых записей
  if (!item.id) {
    const prefixMap: Record<CollectionName, string> = {
      articles: 'a',
      projects: 'p',
      reels: 'v',
      reviews: 'r',
      promotions: 'promo',
      beforeAfter: 'ba',
    };
    item.id = makeId(prefixMap[name]);
  }
  if (!item.createdAt) item.createdAt = now;
  item.updatedAt = now;

  if (name !== 'reviews') {
    if (!item.slug && typeof item.title === 'string') {
      item.slug = slugify(item.title);
    }
    if (name === 'articles' && item.status === 'published' && !item.date) {
      item.date = now.slice(0, 10);
    }
  }
  if (name === 'reviews' && !item.date) {
    item.date = now.slice(0, 10);
  }

  try {
    const saved = await saveCollectionItem<{ id: string }>(
      name,
      item,
      `content(${name}): сохранить ${String(item.title || item.name || item.id)}`
    );
    revalidatePath('/', 'layout');
    const deploy = process.env.ADMIN_AUTO_DEPLOY === 'false'
      ? { triggered: false, message: 'Автодеплой отключён' }
      : await triggerDeploy();
    return NextResponse.json({ success: true, item: saved, deploy });
  } catch (error) {
    if (error instanceof z.ZodError) {
      const details = error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      }));
      return NextResponse.json(
        { success: false, error: 'Проверьте поля формы', details },
        { status: 400 }
      );
    }
    console.error(`[admin] Ошибка сохранения ${name}:`, error);
    return NextResponse.json(
      { success: false, error: (error as Error).message || 'Ошибка сохранения' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ collection: string }> }
) {
  if (!(await getAdminSession())) return unauthorized();
  const { collection } = await params;
  const name = parseCollection(collection);
  if (!name) {
    return NextResponse.json({ success: false, error: 'Неизвестная коллекция' }, { status: 404 });
  }

  const id = new URL(request.url).searchParams.get('id');
  if (!id) {
    return NextResponse.json({ success: false, error: 'Не указан id' }, { status: 400 });
  }

  try {
    const removed = await deleteCollectionItem(name, id, `content(${name}): удалить ${id}`);
    if (!removed) {
      return NextResponse.json({ success: false, error: 'Запись не найдена' }, { status: 404 });
    }
    revalidatePath('/', 'layout');
    const deploy = process.env.ADMIN_AUTO_DEPLOY === 'false'
      ? { triggered: false, message: 'Автодеплой отключён' }
      : await triggerDeploy();
    return NextResponse.json({ success: true, deploy });
  } catch (error) {
    console.error(`[admin] Ошибка удаления ${name}:`, error);
    return NextResponse.json(
      { success: false, error: (error as Error).message || 'Ошибка удаления' },
      { status: 500 }
    );
  }
}
