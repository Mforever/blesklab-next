import type { ReactNode } from 'react';

interface SectionHeadingProps {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: 'center' | 'left';
  size?: 'section' | 'page';
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
}

export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
  size = 'section',
  as: Heading = 'h2',
  className = '',
}: SectionHeadingProps) {
  const centered = align === 'center';
  const titleClass =
    size === 'page'
      ? 'text-3xl font-bold leading-tight tracking-tight text-text-primary sm:text-4xl lg:text-5xl'
      : 'text-2xl font-bold tracking-tight text-text-primary sm:text-3xl lg:text-4xl';

  return (
    <div className={`${centered ? 'text-center' : 'text-left'} ${className}`}>
      {eyebrow && (
        <span className="mb-3 inline-block text-xs font-medium uppercase tracking-[0.15em] text-accent sm:mb-4 sm:text-sm sm:tracking-[0.2em]">
          {eyebrow}
        </span>
      )}
      <Heading className={titleClass}>{title}</Heading>
      {description && (
        <p
          className={`mt-3 text-sm leading-relaxed text-text-secondary sm:text-base ${
            centered ? 'mx-auto max-w-2xl' : 'max-w-2xl'
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
