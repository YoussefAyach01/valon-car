"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";

gsap.registerPlugin(ScrollTrigger);

const words = ["Réservez", "aujourd’hui,", "roulez", "demain."];

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(q("[data-word]"), {
        yPercent: 110,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.12,
        delay: 0.15,
      });
      gsap.from(q("[data-fade]"), {
        opacity: 0,
        y: 16,
        duration: 0.8,
        stagger: 0.12,
        delay: 0.7,
      });
      // The photo drifts slower than the page, like looking out of a moving car.
      gsap.to(q("[data-photo]"), {
        yPercent: 12,
        scale: 1.08,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={root}
      aria-labelledby="titre-hero"
      className="relative flex min-h-svh items-end overflow-hidden bg-nuit"
    >
      <div data-photo className="absolute inset-0">
        <Image
          src="/media/hero.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[72%_center]"
        />
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-nuit via-nuit/55 to-nuit/20 md:bg-gradient-to-r md:from-nuit/90 md:via-nuit/40 md:to-transparent"
      />

      <div className="relative mx-auto w-full max-w-6xl px-5 pb-16 pt-32 md:pb-24">
        <p
          data-fade
          className="font-mono text-sm tracking-widest text-ambre-vif uppercase"
        >
          Location de voitures
        </p>
        <h1
          id="titre-hero"
          className="mt-4 max-w-4xl font-display text-5xl leading-[0.98] font-extrabold tracking-tight sm:text-6xl md:text-7xl"
        >
          {words.map((w) => (
            <span
              key={w}
              className="mr-[0.25em] inline-block overflow-hidden align-bottom"
            >
              <span data-word className="inline-block">
                {w}
              </span>
            </span>
          ))}
        </h1>
        <p data-fade className="mt-6 max-w-md text-lg text-craie/90">
          Citadines, berlines, SUV et premium. Choisissez vos dates, le prix
          s’affiche tout de suite.
        </p>
        <a
          data-fade
          href="#reservation"
          className="mt-8 inline-block bg-ambre px-8 py-4 font-display text-base font-bold tracking-wide text-nuit uppercase transition-colors hover:bg-ambre-vif"
        >
          Voir le prix
        </a>
        <p data-fade className="mt-10 font-mono text-xs text-brume">
          Image d’illustration générée par IA, pas la flotte réelle.
        </p>
      </div>
    </section>
  );
}
