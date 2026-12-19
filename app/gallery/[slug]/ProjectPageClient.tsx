// app/gallery/[slug]/ProjectPageClient.tsx
'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Icon from '@/components/ui/Icon';
import Button from '@/components/ui/Button';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import SectionHeading from '@/components/ui/SectionHeading';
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
    <div className="page-shell !pb-12">
      <div className="container-custom">
        <div className="mb-4 flex items-center justify-between gap-4">
          <Breadcrumbs items={[{ label: 'Галерея', href: '/gallery' }, { label: project.title }]} />

          <div className="mb-6 flex shrink-0 items-center gap-2">
            {prevSlug && (
              <Link
                href={`/gallery/${prevSlug}`}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/5 bg-bg-element text-text-secondary transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/30 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70"
                aria-label="Предыдущий проект"
              >
                <Icon name="FaChevronLeft" className="h-3.5 w-3.5" />
              </Link>
            )}
            {nextSlug && (
              <Link
                href={`/gallery/${nextSlug}`}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/5 bg-bg-element text-text-secondary transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/30 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70"
                aria-label="Следующий проект"
              >
                <Icon name="FaChevronRight" className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>

        {/* Основной контент: фото + описание */}
        <div className="flex w-full flex-col gap-6 lg:flex-row">
          {/* Фото — слева, занимает больше места */}
          <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            <div className="card-base relative min-h-[280px] flex-1 overflow-hidden border-white/10 sm:min-h-[400px]">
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
                    className="absolute left-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition-colors hover:bg-accent hover:text-bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    aria-label="Предыдущее фото"
                  >
                    <Icon name="FaChevronLeft" className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActivePhoto((prev) => (prev + 1) % project.photos.length)
                    }
                    className="absolute right-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition-colors hover:bg-accent hover:text-bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    aria-label="Следующее фото"
                  >
                    <Icon name="FaChevronRight" className="h-3.5 w-3.5" />
                  </button>
                </>
              )}

              <div className="absolute bottom-3 right-3 rounded-full bg-black/50 px-2.5 py-1 text-[11px] text-white backdrop-blur-sm">
                {activePhoto + 1} / {project.photos.length}
              </div>
            </div>

            {project.photos.length > 1 && (
              <div className="scrollbar-hide mt-3 flex gap-2 overflow-x-auto pb-1">
                {project.photos.map((photo, idx) => (
                  <button
                    type="button"
                    key={idx}
                    onClick={() => setActivePhoto(idx)}
                    aria-label={`Фото ${idx + 1}`}
                    aria-current={activePhoto === idx}
                    className={`h-11 w-14 flex-shrink-0 overflow-hidden rounded-lg border-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:h-12 sm:w-16 ${
                      activePhoto === idx ? 'border-accent' : 'border-transparent opacity-50 hover:opacity-80'
                    }`}
                  >
                    <Image
                      src={photo.src}
                      alt={photo.alt || `${project.title} — фото ${idx + 1}`}
                      width={64}
                      height={48}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Описание — справа */}
          <div className="flex flex-col gap-4 lg:w-80 xl:w-96">
            <div>
              <h1 className="mb-2 text-xl font-bold leading-tight tracking-tight sm:text-2xl">
                {project.title}
              </h1>
              <div className="mb-2 flex flex-wrap gap-1.5">
                {project.services.map((service) => (
                  <span
                    key={service}
                    className="rounded-full bg-accent/20 px-2.5 py-0.5 text-[11px] text-accent"
                  >
                    {SERVICE_LABELS[service] || service}
                  </span>
                ))}
              </div>
              <p className="text-xs text-text-secondary/60">{project.date}</p>
            </div>

            <div className="card-base flex-1 p-4">
              <p className="mb-1 text-[11px] uppercase tracking-wider text-text-secondary/50">
                Фото {activePhoto + 1}
              </p>
              <p className="text-sm leading-relaxed text-text-secondary">
                {currentPhoto?.caption || currentPhoto?.alt || ''}
              </p>
            </div>

            <div className="card-base p-4">
              <p className="mb-1 text-[11px] uppercase tracking-wider text-text-secondary/50">
                О проекте
              </p>
              <p className="text-sm leading-relaxed text-text-secondary">
                {project.description}
              </p>
            </div>

            {projectVideo && (
              <div className="card-base overflow-hidden border-white/10">
                <VkVideoPlayer src={projectVideo} title={`Видео: ${project.title}`} />
              </div>
            )}

            <Button fullWidth onClick={handleOrderClick}>
              Хочу такой же результат
            </Button>
          </div>
        </div>

        {/* До / После */}
        {project.beforeAfter && project.beforeAfter.length > 0 && (
          <section className="section-surface mt-12 rounded-2xl py-8 sm:py-10">
            <div className="mb-6">
              <SectionHeading
                eyebrow="Результат"
                title="До / После"
                description="Передвигайте ползунок, чтобы увидеть разницу"
              />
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
    </div>
  );
}
