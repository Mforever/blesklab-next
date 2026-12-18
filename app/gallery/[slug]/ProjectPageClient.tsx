// app/gallery/[slug]/ProjectPageClient.tsx
'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Icon from '@/components/ui/Icon';
import BeforeAfterSlider from '@/components/ui/BeforeAfterSlider';
import VkVideoPlayer from '@/components/ui/VkVideoPlayer';
import { useModalContext } from '@/contexts/ModalContext';
import { parseVkVideoUrl } from '@/lib/content/vk';
import type { ProjectRecord } from '@/lib/content/schemas';

const SERVICE_LABELS: Record<string, string> = {
  polish: 'Полировка',
  ceramic: 'Керамика',
  ppf_partial: 'Бронирование зон',
  ppf_full: 'Полное бронирование',
  scratch_repair: 'Реставрация',
  pdr: 'PDR (удаление вмятин)',
};

export function ProjectPageClient({
  project,
  prevSlug,
  nextSlug,
}: {
  project: ProjectRecord;
  prevSlug: string | null;
  nextSlug: string | null;
}) {
  const { openModal } = useModalContext();
  const [activePhoto, setActivePhoto] = useState(0);
  const currentPhoto = project.photos[activePhoto] || project.photos[0];
  const projectVideo = project.video ? parseVkVideoUrl(project.video)?.embedUrl : null;

  const handleOrderClick = () => {
    openModal({
      serviceType: 'general',
      serviceName: `проект «${project.title}»`,
      source: 'gallery_project',
    });
  };

  return (
    <div className="min-h-screen bg-bg-primary flex flex-col">
      {/* Верхняя панель */}
      <div className="pt-20 sm:pt-24 pb-3 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <nav className="flex items-center gap-2 text-xs text-text-secondary/60" aria-label="Хлебные крошки">
            <Link href="/gallery" className="hover:text-accent transition-colors">
              Галерея
            </Link>
            <span>/</span>
            <span className="text-text-secondary truncate max-w-[200px] sm:max-w-xs">
              {project.title}
            </span>
          </nav>

          <div className="flex items-center gap-2">
            {prevSlug && (
              <Link
                href={`/gallery/${prevSlug}`}
                className="w-8 h-8 rounded-lg bg-bg-element hover:bg-accent/20 text-text-secondary hover:text-accent flex items-center justify-center transition-all"
                aria-label="Предыдущий проект"
              >
                <Icon name="FaChevronLeft" className="w-3.5 h-3.5" />
              </Link>
            )}
            {nextSlug && (
              <Link
                href={`/gallery/${nextSlug}`}
                className="w-8 h-8 rounded-lg bg-bg-element hover:bg-accent/20 text-text-secondary hover:text-accent flex items-center justify-center transition-all"
                aria-label="Следующий проект"
              >
                <Icon name="FaChevronRight" className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Основной контент: фото + описание */}
      <div className="flex-1 flex flex-col lg:flex-row gap-4 px-4 sm:px-6 lg:px-8 pb-6 max-w-7xl mx-auto w-full">
        {/* Фото — слева, занимает больше места */}
        <div className="flex-1 flex flex-col min-h-0">
          <div className="relative flex-1 bg-bg-element rounded-xl overflow-hidden min-h-[300px] sm:min-h-[400px]">
            {currentPhoto && (
              <Image
                src={currentPhoto.src}
                alt={currentPhoto.alt || project.title}
                fill
                className="object-contain"
                sizes="(max-width: 1024px) 100vw, 70vw"
                priority={activePhoto === 0}
              />
            )}

            {project.photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActivePhoto((prev) => (prev - 1 + project.photos.length) % project.photos.length)
                  }
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 hover:bg-accent text-white transition-all flex items-center justify-center"
                  aria-label="Предыдущее фото"
                >
                  <Icon name="FaChevronLeft" className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActivePhoto((prev) => (prev + 1) % project.photos.length)
                  }
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 hover:bg-accent text-white transition-all flex items-center justify-center"
                  aria-label="Следующее фото"
                >
                  <Icon name="FaChevronRight" className="w-3.5 h-3.5" />
                </button>
              </>
            )}

            <div className="absolute bottom-2 right-2 bg-black/50 backdrop-blur-sm rounded-full px-2.5 py-1 text-white text-[10px]">
              {activePhoto + 1} / {project.photos.length}
            </div>
          </div>

          {project.photos.length > 1 && (
            <div className="flex gap-1.5 mt-2 overflow-x-auto pb-1 scrollbar-hide">
              {project.photos.map((photo, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => setActivePhoto(idx)}
                  aria-label={`Фото ${idx + 1}`}
                  aria-current={activePhoto === idx}
                  className={`flex-shrink-0 w-12 h-10 sm:w-14 sm:h-11 rounded-lg overflow-hidden border-2 transition-all ${activePhoto === idx ? 'border-accent' : 'border-transparent opacity-50 hover:opacity-80'
                    }`}
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt || `${project.title} — фото ${idx + 1}`}
                    width={56}
                    height={44}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Описание — справа */}
        <div className="lg:w-80 xl:w-96 flex flex-col gap-4">
          <div>
            <h1 className="text-lg sm:text-xl font-bold leading-tight mb-1.5">
              {project.title}
            </h1>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {project.services.map((service) => (
                <span
                  key={service}
                  className="bg-accent/20 text-accent text-[10px] px-2 py-0.5 rounded-full"
                >
                  {SERVICE_LABELS[service] || service}
                </span>
              ))}
            </div>
            <p className="text-text-secondary/60 text-[10px]">{project.date}</p>
          </div>

          <div className="bg-bg-element rounded-xl p-3 flex-1">
            <p className="text-text-secondary/40 text-[10px] uppercase tracking-wider mb-1">
              Фото {activePhoto + 1}
            </p>
            <p className="text-text-secondary text-xs leading-relaxed">
              {currentPhoto?.caption || currentPhoto?.alt || ''}
            </p>
          </div>

          <div className="bg-bg-element rounded-xl p-3">
            <p className="text-text-secondary/40 text-[10px] uppercase tracking-wider mb-1">
              О проекте
            </p>
            <p className="text-text-secondary text-xs leading-relaxed">
              {project.description}
            </p>
          </div>

          {projectVideo && (
            <div className="rounded-xl overflow-hidden border border-white/10">
              <VkVideoPlayer src={projectVideo} title={`Видео: ${project.title}`} />
            </div>
          )}

          <button
            type="button"
            onClick={handleOrderClick}
            className="w-full py-2.5 bg-accent hover:bg-accent-hover text-bg-primary rounded-xl font-medium transition-all text-sm"
          >
            Хочу такой же результат
          </button>
        </div>
      </div>

      {/* До / После */}
      {project.beforeAfter && project.beforeAfter.length > 0 && (
        <section className="px-4 sm:px-6 lg:px-8 pb-12 max-w-7xl mx-auto w-full">
          <div className="text-center mb-5">
            <span className="inline-block text-accent font-medium text-xs uppercase tracking-[0.2em] mb-2">
              Результат
            </span>
            <h2 className="text-xl sm:text-2xl font-bold">До / После</h2>
            <p className="text-text-secondary/60 text-xs mt-1">
              Передвигайте ползунок, чтобы увидеть разницу
            </p>
          </div>
          <BeforeAfterSlider
            items={project.beforeAfter.map((item, index) => ({
              id: index,
              title: item.title || `Пара ${index + 1}`,
              before: item.before,
              after: item.after,
            }))}
          />
        </section>
      )}
    </div>
  );
}
