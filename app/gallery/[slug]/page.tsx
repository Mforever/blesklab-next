// app/gallery/[slug]/page.tsx
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getAllProjects, getProjectBySlug } from '@/lib/content/repository';
import { ProjectPageClient } from './ProjectPageClient';

export async function generateStaticParams() {
  return getAllProjects().map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    return { title: 'Проект не найден' };
  }

  return {
    title: project.title,
    description: project.description,
    alternates: {
      canonical: `https://blesklab.ru/gallery/${slug}`,
    },
    openGraph: {
      title: `${project.title} | Лаборатория блеска`,
      description: project.description,
      images: [{ url: project.cover.src, width: 1200, height: 900, alt: project.cover.alt || project.title }],
    },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const allProjects = getAllProjects();
  const currentIndex = allProjects.findIndex((p) => p.slug === project.slug);
  const prevProject = currentIndex > 0 ? allProjects[currentIndex - 1] : null;
  const nextProject = currentIndex >= 0 && currentIndex < allProjects.length - 1 ? allProjects[currentIndex + 1] : null;

  return (
    <ProjectPageClient
      project={project}
      prevSlug={prevProject?.slug ?? null}
      nextSlug={nextProject?.slug ?? null}
    />
  );
}
