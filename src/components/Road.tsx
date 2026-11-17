"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { steps } from "@/lib/content";

gsap.registerPlugin(ScrollTrigger);

/** A winding road that draws itself as you scroll; the amber dot is the car, one stop per step. */
export function Road() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const path = el.querySelector<SVGPathElement>("[data-road]");
    const dot = el.querySelector<SVGCircleElement>("[data-car]");
    if (!path || !dot) return;
    const len = path.getTotalLength();
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      const place = (p: number) => {
        const pt = path.getPointAtLength(len * p);
        dot.setAttribute("cx", String(pt.x));
        dot.setAttribute("cy", String(pt.y));
      };
      place(0);
      ScrollTrigger.create({
        trigger: el,
        start: "top 70%",
        end: "bottom 40%",
        scrub: 0.5,
        onUpdate: (self) => {
          gsap.set(path, { strokeDashoffset: len * (1 - self.progress) });
          place(self.progress);
        },
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <div ref={root} className="relative">
      <svg
        viewBox="0 0 1000 120"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="hidden h-24 w-full md:block"
      >
        <path
          d="M0 80 C 150 10, 250 110, 400 60 S 650 10, 780 70 S 920 100, 1000 40"
          fill="none"
          stroke="#a9bec1"
          strokeOpacity="0.25"
          strokeWidth="3"
          strokeDasharray="2 10"
          strokeLinecap="round"
        />
        <path
          data-road
          d="M0 80 C 150 10, 250 110, 400 60 S 650 10, 780 70 S 920 100, 1000 40"
          fill="none"
          stroke="#f2a33a"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle data-car cx="0" cy="80" r="9" fill="#ffbd5c" />
      </svg>
      <ol className="mt-8 grid gap-8 md:grid-cols-4">
        {steps.map((s, i) => (
          <li key={s.title} className="border-l-2 border-ambre pl-5">
            <span className="sr-only">Étape {i + 1} : </span>
            <h3 className="font-display text-2xl font-bold">{s.title}</h3>
            <p className="mt-2 text-brume">{s.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
