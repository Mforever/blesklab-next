// components/home/GalleryPreview.tsx
import Link from 'next/link';
import Image from 'next/image';
import Reveal from '@/components/ui/Reveal';
import type { ProjectRecord } from '@/lib/content/schemas';

export default function GalleryPreview({ projects }: { projects: ProjectRecord[] }) {
  const previewProjects = [...projects]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 4);

  return (
    <section className="section-surface bg-bg-primary py-16 sm:py-20">
      <div className="container-custom">
        <Reveal className="mb-10 sm:mb-12">
          <div className="text-center">
            <span className="mb-3 inline-block text-xs font-medium uppercase tracking-[0.15em] text-accent sm:mb-4 sm:text-sm sm:tracking-[0.2em]">
              Портфолио
            </span>
            <h2 className="mb-3 text-2xl font-bold sm:mb-4 sm:text-3xl md:text-4xl">Наши работы</h2>
            <p className="mx-auto max-w-2xl text-sm text-text-secondary sm:text-base">
              Каждый проект — это история преображения автомобиля
            </p>
          </div>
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
                  className="group block rounded-2xl transition-transform duration-500 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary"
                >
                  <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/5 transition-colors duration-500 group-hover:border-accent/25">
                    <Image
                      src={project.cover.src}
                      alt={project.cover.alt || project.title}
                      fill
                      className="object-cover brightness-[0.5] transition-all duration-700 group-hover:scale-105 group-hover:brightness-[0.75]"
                      sizes="(max-width: 640px) 50vw, 25vw"
                    />
                    <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/0 transition-all duration-500 group-hover:ring-accent/30" />

                    <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4">
                      <h3 className="line-clamp-2 text-xs font-medium leading-snug text-white/80 transition-colors group-hover:text-white sm:text-sm">
                        {project.title}
                      </h3>
                      <span className="mt-1.5 inline-flex items-center gap-1 text-[10px] text-accent/60 transition-all group-hover:gap-1.5 group-hover:text-accent sm:text-xs">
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
