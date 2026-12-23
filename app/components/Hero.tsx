"use client";

import { useEffect, useState } from "react";
import { slides } from "../data";
import { Art } from "./Art";
import { Icon } from "./icons";
import { Button } from "./ui/Button";

export function Hero() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setI((v) => (v + 1) % slides.length), 5500);
    return () => clearInterval(t);
  }, [paused]);

  const go = (n: number) => setI((n + slides.length) % slides.length);
  const s = slides[i];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured offers"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="mx-auto mt-5 w-full max-w-[1440px] px-4 sm:px-6"
    >
      <div
        className="relative grid overflow-hidden rounded-[1.75rem] bg-brand text-white md:grid-cols-2"
      >
        {/* Every slide's text sits in the same grid cell, so the box is as tall as the longest one and never resizes between slides. */}
        <div className="relative z-10 grid p-7 pb-16 sm:p-12 sm:pb-16 lg:p-16 lg:pb-20" aria-live="polite">
          {slides.map((slide, n) => (
            <div
              key={slide.title}
              aria-hidden={n !== i}
              inert={n !== i}
              className={`col-start-1 row-start-1 flex flex-col justify-center gap-4 transition-opacity duration-500 ${n === i ? "opacity-100" : "pointer-events-none opacity-0"}`}
            >
              <span className="flex w-fit items-center gap-2 rounded-full bg-white/10 px-3 py-1 font-mono text-xs uppercase tracking-[0.12em] text-accent">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-power" />
                {slide.eyebrow}
              </span>
              {n === 0 ? (
                <h1 className="text-balance text-3xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.25rem]">{slide.title}</h1>
              ) : (
                <p className="text-balance text-3xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.25rem]">{slide.title}</p>
              )}
              <p className="max-w-md text-white/75">{slide.body}</p>
              <div className="mt-2 trace" />
              <Button href={slide.href} variant="accent" icon="cart" className="mt-2 w-fit">
                {slide.cta}
              </Button>
            </div>
          ))}
        </div>

        <div className="relative hidden min-h-[320px] md:block">
          <div className="absolute inset-y-6 right-6 left-0 overflow-hidden rounded-[2.5rem] rounded-l-[8rem]">
            <Art kind={s.kind} tone={s.tone} className="h-full w-full object-cover" />
          </div>
        </div>

        <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full bg-white px-3 py-1.5 md:left-7 md:translate-x-0 sm:md:left-12">
          <button onClick={() => go(i - 1)} aria-label="Previous slide" className="text-brand"><Icon name="chevronLeft" width={16} height={16} /></button>
          {slides.map((_, n) => (
            <button
              key={n}
              onClick={() => setI(n)}
              aria-label={`Go to slide ${n + 1}`}
              aria-current={n === i}
              className={`h-2 rounded-full transition-all ${n === i ? "w-6 bg-brand" : "w-2 bg-brand/30"}`}
            />
          ))}
          <button onClick={() => go(i + 1)} aria-label="Next slide" className="text-brand"><Icon name="chevronRight" width={16} height={16} /></button>
        </div>
      </div>
    </section>
  );
}
