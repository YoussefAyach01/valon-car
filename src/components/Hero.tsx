"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Frames extracted from a Gemini (Veo) clip: an SUV drives toward the camera on a coastal road. */
const FRAMES = 150;
const frameSrc = (i: number) =>
  `/media/frames/f${String(i + 1).padStart(3, "0")}.webp`;
/** Where the car sits in the source frame (fractions) so we can place it deliberately on screen. */
const CAR_X = 0.5;
const CAR_Y = 0.55;

export function Hero() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = section.current;
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!root || !cv || !ctx) return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const small = window.matchMedia("(max-width: 767px)").matches;
    const stride = small ? 2 : 1; // phones load half the frames
    const images: (HTMLImageElement | undefined)[] = new Array(FRAMES);
    let target = reduce ? 0.55 : 0;
    let shown = target;
    let lastDrawn = -1;
    let alive = true;

    function nearestLoaded(i: number): HTMLImageElement | undefined {
      for (let d = 0; d < FRAMES; d++) {
        const a = images[i - d];
        if (a) return a;
        const b = images[i + d];
        if (b) return b;
      }
    }

    function draw(force = false) {
      const idx = Math.round(shown * (FRAMES - 1));
      if (!force && idx === lastDrawn) return;
      const img = nearestLoaded(idx);
      if (!img || !cv || !ctx) return;
      lastDrawn = idx;
      const cw = cv.width;
      const ch = cv.height;
      const wide = cw / ch > img.naturalWidth / img.naturalHeight;
      // Phones: car in the upper half, text below. Wide screens: whole frame fitted to the
      // height and shifted right so the headline has room on the left (CSS mask fades the edge).
      const s = small
        ? (cw / img.naturalWidth) * 1.8
        : wide
          ? (ch / img.naturalHeight) * 1.1
          : Math.max(cw / img.naturalWidth, ch / img.naturalHeight) * 1.15;
      const iw = img.naturalWidth * s;
      const ih = img.naturalHeight * s;
      const wantX = (small ? 0.5 : 0.64) * cw;
      let x = wantX - CAR_X * iw;
      if (small || !wide) x = Math.min(0, Math.max(cw - iw, x));
      const y = small ? 0.3 * ch - CAR_Y * ih : (ch - ih) / 2;
      ctx.drawImage(img, x, y, iw, ih);
    }

    function resize() {
      if (!cv) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(cv.clientWidth * dpr);
      cv.height = Math.round(cv.clientHeight * dpr);
      draw(true);
    }

    const order: number[] = [0, FRAMES - 1];
    for (let i = stride; i < FRAMES - 1; i += stride) order.push(i);
    let next = 0;
    function loadNext() {
      if (!alive || next >= order.length) return;
      const i = order[next++];
      const img = new Image();
      img.onload = () => {
        images[i] = img;
        draw(true);
        loadNext();
      };
      img.onerror = loadNext;
      img.src = frameSrc(i);
    }
    for (let k = 0; k < 6; k++) loadNext();

    resize();
    window.addEventListener("resize", resize);

    const tick = () => {
      shown += (target - shown) * 0.14; // light smoothing so scrubbing feels fluid
      if (Math.abs(target - shown) < 0.0005) shown = target;
      draw();
    };

    const q = gsap.utils.selector(root);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.ticker.add(tick);
      gsap.from(q("[data-intro]"), {
        opacity: 0,
        y: 24,
        duration: 1,
        stagger: 0.14,
        delay: 0.3,
        ease: "power2.out",
      });
      gsap.set(q("[data-late]"), { opacity: 0, y: 16 });
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          onUpdate: (self) => {
            target = self.progress;
          },
        },
      });
      tl.to(q("[data-hint]"), { opacity: 0, duration: 0.05 }, 0)
        .to(q("[data-late='1']"), { opacity: 1, y: 0, duration: 0.15 }, 0.35)
        .to(q("[data-late='2']"), { opacity: 1, y: 0, duration: 0.15 }, 0.7);
      return () => gsap.ticker.remove(tick);
    });

    return () => {
      alive = false;
      window.removeEventListener("resize", resize);
      mm.revert();
    };
  }, []);

  return (
    <section
      ref={section}
      aria-labelledby="titre-hero"
      className="relative h-[320svh] bg-nuit motion-reduce:h-svh"
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        <canvas
          ref={canvas}
          aria-hidden="true"
          className="absolute inset-0 h-full w-full [mask-image:linear-gradient(to_bottom,black_48%,transparent_64%)] md:[mask-image:linear-gradient(to_right,transparent_16%,black_50%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-nuit/95 via-nuit/20 to-nuit/40 md:bg-gradient-to-r md:from-nuit/90 md:via-nuit/45 md:to-transparent"
        />

        <div className="relative mx-auto flex h-full w-full max-w-6xl flex-col justify-end px-5 pb-14 md:justify-center md:pb-0">
          <p
            data-intro
            className="hidden font-mono text-sm tracking-widest text-ambre-vif uppercase md:block"
          >
            Location de voitures
          </p>
          <h1
            id="titre-hero"
            data-intro
            className="mt-4 max-w-xl font-display text-5xl leading-[0.98] font-extrabold tracking-tight sm:text-6xl md:text-7xl"
          >
            Réservez aujourd’hui, roulez demain.
          </h1>
          <p
            data-late="1"
            className="mt-6 hidden max-w-md text-lg text-craie/90 motion-reduce:!opacity-100 md:block"
          >
            Citadines, berlines, SUV et premium. Choisissez vos dates, le prix
            s’affiche tout de suite.
          </p>
          <a
            data-late="2"
            href="#reservation"
            className="mt-8 inline-block w-fit bg-ambre px-8 py-4 font-display text-base font-bold tracking-wide text-nuit uppercase transition-colors hover:bg-ambre-vif motion-reduce:!opacity-100"
          >
            Voir le prix
          </a>
          <p className="mt-6 font-mono text-xs text-brume md:mt-10">
            Vidéo d’illustration générée par IA, pas la flotte réelle.
          </p>
          <p
            data-hint
            className="absolute right-5 bottom-6 hidden font-mono text-xs tracking-widest text-craie/70 uppercase motion-reduce:hidden md:block"
          >
            Faites défiler
          </p>
        </div>
      </div>
    </section>
  );
}
