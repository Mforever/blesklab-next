// components/home/GalleryPreview.tsx
import Link from 'next/link';
import Image from 'next/image';
import Reveal from '@/components/ui/Reveal';
import SectionHeading from '@/components/ui/SectionHeading';
import type { ProjectRecord } from '@/lib/content/schemas';

export default function GalleryPreview({ projects }: { projects: ProjectRecord[] }) {
  const previewProjects = [...projects]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 4);

  return (
    <section className="section-surface bg-bg-primary py-16 sm:py-20">
      <div className="container-custom">
        <Reveal className="mb-10 sm:mb-12">
          <SectionHeading
            eyebrow="Портфолио"
            title="Наши работы"
            description="Каждый проект — это история преображения автомобиля"
          />
        </Reveal>

        {previewProjects.length === 0 ? (
          <p className="text-center text-sm text-text-secondary">Проекты скоро появятся.</p>
        ) : (
          <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
            {previewProjects.map((project, index) => (
              <Reveal
                key={project.slug}
                delay={index * 0.07}
                className="w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(25%-0.5rem)]"
              >
                <Link
                  href={`/gallery/${project.slug}`}
                  className="group card-base card-interactive block overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary"
                >
                  <div className="relative aspect-[4/5] overflow-hidden">
                    <Image
                      src={project.cover.src}
                      alt={project.cover.alt || project.title}
                      fill
                      className="object-cover brightness-[0.62] transition-all duration-700 group-hover:scale-105 group-hover:brightness-[0.8]"
                      sizes="(max-width: 640px) 100vw, 25vw"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />

                    <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4">
                      <h3 className="line-clamp-2 text-xs font-medium leading-snug text-white/90 transition-colors group-hover:text-white sm:text-sm">
                        {project.title}
                      </h3>
                      <span className="mt-1.5 inline-flex items-center gap-1 text-[10px] text-accent/70 transition-all group-hover:gap-1.5 group-hover:text-accent sm:text-xs">
                        Подробнее
                        <span className="text-[9px]">→</span>
                      </span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        )}

        <Reveal className="mt-6 text-center sm:mt-8" delay={0.1}>
          <Link
            href="/gallery"
            className="inline-flex items-center gap-2 rounded-md text-sm font-medium text-accent transition-all hover:gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary"
          >
            Смотреть все работы
            <span className="text-xs">→</span>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
