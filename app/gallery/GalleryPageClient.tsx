// app/gallery/GalleryPageClient.tsx
'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import PromoBanner from '@/components/promo/PromoBanner';
import type { ProjectRecord, PromotionRecord } from '@/lib/content/schemas';

export default function GalleryPageClient({ projects, promos }: { projects: ProjectRecord[]; promos: PromotionRecord[] }) {
  const sortedProjects = [...projects].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <div className="min-h-screen bg-bg-primary pt-20 sm:pt-24 pb-20">
      <div className="container-custom">
        <div className="text-center mb-10 sm:mb-12">
          <span className="inline-block text-accent font-medium text-sm uppercase tracking-[0.2em] mb-3 sm:mb-4">Наши работы</span>
          <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold mb-3 sm:mb-4">Портфолио работ — детейлинг в Омске</h1>
          <p className="text-text-secondary max-w-2xl mx-auto text-sm sm:text-base">Реальные примеры полировки, керамики и бронирования автомобилей</p>
          <div className="w-16 sm:w-20 h-1 bg-accent mx-auto mt-4 sm:mt-6 rounded-full" />
        </div>
        {sortedProjects.length === 0 ? (
          <p className="text-center text-text-secondary text-sm">Работы скоро появятся.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
            {sortedProjects.map((project, index) => (
              <motion.div
                key={project.slug}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
              >
                <Link
                  href={`/gallery/${project.slug}`}
                  className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-2xl"
                >
                  <div className="relative aspect-[16/10] rounded-2xl overflow-hidden">
                    <Image
                      src={project.cover.src}
                      alt={project.cover.alt || project.title}
                      fill
                      className="object-cover brightness-[0.4] group-hover:brightness-[0.65] group-hover:scale-105 transition-all duration-700"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                    <div className="absolute inset-0 ring-1 ring-inset ring-white/0 group-hover:ring-accent/30 rounded-2xl transition-all duration-500 pointer-events-none" />
                    <div className="absolute bottom-0 left-0 right-0 p-4 flex justify-between items-end">
                      <span className="text-white/60 text-xs group-hover:text-white/80 transition-colors">
                        {project.title}
                      </span>
                      <span className="text-accent/60 text-xs font-medium inline-flex items-center gap-1 group-hover:text-accent group-hover:gap-1.5 transition-all">
                        Подробнее
                        <span className="text-[10px]">→</span>
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
        {promos.length > 0 && (
          <div className="mt-12">
            <PromoBanner promotions={promos} />
          </div>
        )}
      </div>
    </div>
  );
}
