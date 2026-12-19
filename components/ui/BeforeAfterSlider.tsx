// components/ui/BeforeAfterSlider.tsx
'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Image from 'next/image';

interface BeforeAfterItem {
  id: string | number;
  title: string;
  before: string;
  after: string;
}

interface BeforeAfterSliderProps {
  items: BeforeAfterItem[];
}

export default function BeforeAfterSlider({ items }: BeforeAfterSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [sliderPos, setSliderPos] = useState(50);
  const [hasInteracted, setHasInteracted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  const current = items[activeIndex];

  const updatePosition = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percent = Math.max(2, Math.min(98, (x / rect.width) * 100));
    setSliderPos(percent);
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    isDragging.current = true;
    setHasInteracted(true);
    updatePosition(e.clientX);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    isDragging.current = true;
    setHasInteracted(true);
    updatePosition(e.touches[0].clientX);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      setHasInteracted(true);
      setSliderPos((p) => Math.max(2, p - 5));
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      setHasInteracted(true);
      setSliderPos((p) => Math.min(98, p + 5));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setHasInteracted(true);
      setSliderPos(2);
    } else if (e.key === 'End') {
      e.preventDefault();
      setHasInteracted(true);
      setSliderPos(98);
    }
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging.current) return;
      updatePosition(e.clientX);
    };
    const handleTouchMove = (e: TouchEvent) => {
      if (!isDragging.current) return;
      updatePosition(e.touches[0].clientX);
    };
    const handleEnd = () => {
      isDragging.current = false;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleEnd);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleEnd);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleEnd);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleEnd);
    };
  }, [updatePosition]);

  const handleChangeAuto = (index: number) => {
    setActiveIndex(index);
    setSliderPos(50);
  };

  if (!current) return null;

  return (
    <div className="mx-auto max-w-4xl">
      {/* Шторка */}
      <div
        ref={containerRef}
        className="relative mb-4 w-full touch-none select-none overflow-hidden rounded-2xl border border-white/10 bg-bg-element shadow-2xl shadow-black/30"
        style={{ aspectRatio: '16/10' }}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
      >
        {/* Слой ПОСЛЕ */}
        <div className="absolute inset-0">
          <Image
            src={current.after}
            alt={`${current.title} — после`}
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 896px"
            draggable={false}
          />
        </div>

        {/* Слой ДО */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ width: `${sliderPos}%` }}
        >
          <div className="absolute inset-0" style={{ width: `${100 / (sliderPos / 100)}%` }}>
            <Image
              src={current.before}
              alt={`${current.title} — до`}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 896px"
              draggable={false}
            />
          </div>
        </div>

        {/* Линия разделения */}
        <div
          className="pointer-events-none absolute inset-y-0 z-10 w-[3px] -translate-x-1/2 bg-white/90 shadow-[0_0_18px_rgba(145,203,125,0.35)]"
          style={{ left: `${sliderPos}%` }}
        />

        {/* Ручка (доступна с клавиатуры) */}
        <div
          role="slider"
          tabIndex={0}
          aria-label={`Сравнение до и после: ${current.title}`}
          aria-orientation="horizontal"
          aria-valuemin={2}
          aria-valuemax={98}
          aria-valuenow={Math.round(sliderPos)}
          aria-valuetext={`${Math.round(sliderPos)}%`}
          onKeyDown={handleKeyDown}
          className={`absolute top-1/2 z-20 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-grab items-center justify-center rounded-full border-2 border-white/80 bg-accent text-bg-primary shadow-xl transition-transform duration-200 hover:scale-105 active:cursor-grabbing active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black ${
            hasInteracted ? '' : 'animate-slider-hint'
          }`}
          style={{ left: `${sliderPos}%` }}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M7 3L13 10L7 17" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M13 3L7 10L13 17" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        {/* Метки */}
        <span className="pointer-events-none absolute left-3 top-3 z-10 rounded-lg border border-white/10 bg-black/55 px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] text-white backdrop-blur-sm">
          ДО
        </span>
        <span className="pointer-events-none absolute right-3 top-3 z-10 rounded-lg bg-accent px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] text-bg-primary shadow-lg shadow-accent/20">
          ПОСЛЕ
        </span>
      </div>

      {/* Выбор автомобиля */}
      {items.length > 1 && (
        <div className="flex flex-wrap justify-center gap-2">
          {items.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleChangeAuto(index)}
              aria-pressed={activeIndex === index}
              className={`rounded-lg px-4 py-2 text-xs font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-secondary ${
                activeIndex === index
                  ? 'bg-accent text-bg-primary'
                  : 'border border-white/5 bg-bg-element text-text-secondary hover:-translate-y-0.5 hover:text-accent'
              }`}
            >
              {item.title}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
