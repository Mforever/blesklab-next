import { NextResponse } from 'next/server';
import { buildUploadPath, processImageUpload } from '@/lib/content/media';
import { saveMediaFile } from '@/lib/content/storage';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const folderRaw = formData.get('folder');
    const folder = typeof folderRaw === 'string' ? folderRaw : 'uploads';

    if (!(file instanceof File)) {
      return NextResponse.json({ success: false, error: 'Файл не передан' }, { status: 400 });
    }

    const inputBuffer = Buffer.from(await file.arrayBuffer());
    const processed = await processImageUpload(inputBuffer);
    const uploadPath = buildUploadPath(folder, file.name || 'image');
    const src = await saveMediaFile(uploadPath, processed.buffer, `media: загрузить ${file.name || 'image'}`);

    return NextResponse.json({
      success: true,
      src,
      width: processed.width,
      height: processed.height,
      size: processed.buffer.length,
    });
  } catch (error) {
    console.error('[admin] Ошибка загрузки изображения:', error);
    return NextResponse.json(
      { success: false, error: (error as Error).message || 'Ошибка загрузки изображения' },
      { status: 400 }
    );
  }
}
