'use client';

import { useMemo } from 'react';

// Параметры фонового воспроизведения VK Видео:
// автозапуск, зацикливание, без звука, без рекомендаций в конце ролика.
const VK_PLAYBACK_PARAMS: Record<string, string> = {
  autoplay: '1',
  loop: '1',
  mute: '1',
  rel: '0',
  showinfo: '0',
  js_api: '1',
};

export function withVkPlaybackParams(src: string): string {
  try {
    const url = new URL(src);
    for (const [key, value] of Object.entries(VK_PLAYBACK_PARAMS)) {
      url.searchParams.set(key, value);
    }
    return url.toString();
  } catch {
    return src;
  }
}

interface VkVideoPlayerProps {
  src: string;
  title: string;
  className?: string;
  loading?: 'lazy' | 'eager';
}

export default function VkVideoPlayer({
  src,
  title,
  className = '',
  loading = 'lazy',
}: VkVideoPlayerProps) {
  const url = useMemo(() => withVkPlaybackParams(src), [src]);

  return (
    <div
      className={`relative w-full aspect-video overflow-hidden bg-black ${className}`}
    >
      <iframe
        src={url}
        className="absolute inset-0 w-full h-full"
        allow="autoplay; encrypted-media; picture-in-picture"
        frameBorder="0"
        loading={loading}
        title={title}
      />
      {/* Прозрачный слой блокирует клики по плееру: видео не уводит в VK и на чужие ролики */}
      <div className="absolute inset-0 z-10 cursor-default" aria-hidden="true" />
    </div>
  );
}
