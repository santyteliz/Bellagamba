"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import clsx from "clsx";
import { SearchBox, type Facet } from "./SearchBox";

export interface HeroSlide {
  src: string;
  alt: string;
  blur?: string;
}

/** Hero full-screen: Ken Burns + crossfade entre las fotos de portada (editables desde el panel), titular con reveal por líneas y buscador protagonista. */
export function Hero({ slides, zonas, tipos, eyebrow, linea1, linea2 }: { slides: HeroSlide[]; zonas: Facet[]; tipos: Facet[]; eyebrow: string; linea1: string; linea2: string }) {
  const [i, setI] = useState(0);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    setLoaded(true);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((x) => (x + 1) % slides.length), 6500);
    return () => clearInterval(t);
  }, [slides.length]);

  return (
    <section aria-label="Portada" className="on-dark relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden bg-ink text-white">
      <div className="absolute inset-0 -z-10">
        {slides.map((s, k) => (
          <div
            key={`${s.src}-${k}`}
            className={clsx("absolute inset-0 transition-opacity duration-[1600ms] ease-in-out", k === i ? "opacity-100" : "opacity-0")}
            aria-hidden={k !== i}
          >
            {(k === 0 || loaded) && (
              <Image
                src={s.src}
                alt={k === 0 ? s.alt : ""}
                fill
                priority={k === 0}
                fetchPriority={k === 0 ? "high" : undefined}
                sizes="100vw"
                quality={80}
                placeholder={s.blur ? "blur" : "empty"}
                blurDataURL={s.blur}
                className="object-cover"
                style={{ animation: k === i ? "kenburns 9s ease-out both" : undefined }}
              />
            )}
          </div>
        ))}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(20_20_20/0.55)_0%,rgb(20_20_20/0.05)_30%,rgb(20_20_20/0.25)_55%,rgb(20_20_20/0.85)_100%)]" />
      </div>

      <div className="container-x pb-24 pt-28 sm:pb-12 sm:pt-36 lg:pb-14">
        <p className="eyebrow mb-6 flex items-center gap-3 text-white/85">
          <span className="h-px w-10 bg-naranja" /> {eyebrow}
        </p>
        <h1 className="hero-title max-w-5xl text-display font-light text-balance">
          <span className="rl" style={{ "--i": 0 } as React.CSSProperties}>
            <span>{linea1}</span>
          </span>
          <span className="rl" style={{ "--i": 1 } as React.CSSProperties}>
            <span className="text-naranja">{linea2}</span>
          </span>
        </h1>

        <div className="mt-10 grid items-end gap-8 lg:mt-14 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div className="hero-fade max-w-5xl" style={{ "--d": "500ms" } as React.CSSProperties}>
            <SearchBox zonas={zonas} tipos={tipos} />
          </div>
          {slides.length > 1 && (
            <div className="hero-fade hidden items-center gap-1.5 lg:flex" style={{ "--d": "700ms" } as React.CSSProperties} aria-hidden="true">
              {slides.map((s, k) => (
                <span key={`${s.src}-${k}`} className="h-1 w-10 overflow-hidden rounded-full bg-white/25">
                  <span className={clsx("block h-full bg-naranja", k === i ? "w-full transition-[width] duration-[6500ms] ease-linear" : k < i ? "w-full" : "w-0")} />
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="hero-fade absolute bottom-6 left-1/2 hidden -translate-x-1/2 lg:block" style={{ "--d": "900ms" } as React.CSSProperties} aria-hidden="true">
        <span className="block h-10 w-px overflow-hidden bg-white/20">
          <span className="block h-1/2 w-full animate-[scrollhint_1.8s_ease-in-out_infinite] bg-white" />
        </span>
      </div>
    </section>
  );
}
