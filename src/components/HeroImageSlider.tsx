"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

export interface HeroSlide {
  src: string;
  alt: string;
  eyebrow: string;
  caption: string;
}

export function HeroImageSlider({ slides }: { slides: HeroSlide[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const safeIndex = slides.length > 0 ? activeIndex % slides.length : 0;

  useEffect(() => {
    if (slides.length <= 1 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 5500);

    return () => clearInterval(timer);
  }, [slides.length, paused]);

  if (slides.length === 0) return null;

  const currentSlide = slides[safeIndex];

  return (
    <div
      className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/10 bg-[#17302C] shadow-2xl lg:aspect-[4/4.4]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Cybersecurity infrastructure highlights"
    >
      {/* Horizontal sliding track */}
      <div
        className="flex h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)]"
        style={{ transform: `translate3d(-${safeIndex * 100}%, 0, 0)` }}
      >
        {slides.map((slide, idx) => (
          <div key={`${slide.src}-${idx}`} className="relative h-full w-full shrink-0">
            <Image
              src={slide.src}
              alt={slide.alt}
              fill
              priority={idx === 0}
              unoptimized
              className="object-cover"
            />
          </div>
        ))}
      </div>

      {/* Consistent dark green Midnight Forest overlay */}
      <div
        className="pointer-events-none absolute inset-0 bg-[#17302C]/65 mix-blend-color"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#0B1918]/85 via-[#0B1918]/30 to-[#17302C]/35"
        aria-hidden="true"
      />

      {/* Bottom caption + minimal slide indicators */}
      <div className="absolute bottom-5 left-5 right-5 rounded-xl border border-white/10 bg-[#0B1918]/85 px-4 py-3.5 backdrop-blur-md">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#9AC5B8]">
            {currentSlide.eyebrow}
          </p>
          {slides.length > 1 && (
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Choose slide">
              {slides.map((slide, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={`dot-${slide.src}-${idx}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Show slide ${idx + 1}: ${slide.eyebrow}`}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      isActive
                        ? "w-5 bg-[#55E6B0]"
                        : "w-1.5 bg-white/30 hover:bg-white/55"
                    }`}
                  />
                );
              })}
            </div>
          )}
        </div>
        <p className="mt-1 text-xs leading-relaxed text-[#D6E3DF]">
          {currentSlide.caption}
        </p>
      </div>
    </div>
  );
}
