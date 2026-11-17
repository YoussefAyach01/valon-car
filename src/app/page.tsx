import { Booking } from "@/components/Booking";
import { Hero } from "@/components/Hero";
import { Road } from "@/components/Road";
import { categories, faq } from "@/lib/content";
import { euro } from "@/lib/pricing";

export default function Home() {
  return (
    <>
      <header className="absolute inset-x-0 top-0 z-20">
        <nav
          aria-label="Principal"
          className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5"
        >
          <a
            href="#"
            className="font-display text-2xl font-extrabold tracking-tight"
          >
            Valon<span className="text-ambre"> Car</span>
          </a>
          <a
            href="#reservation"
            className="font-mono text-xs tracking-widest uppercase underline-offset-8 hover:underline"
          >
            Réserver
          </a>
        </nav>
      </header>

      <main id="contenu">
        <Hero />

        <section aria-labelledby="flotte" className="bg-nuit px-5 py-24">
          <div className="mx-auto max-w-6xl">
            <h2
              id="flotte"
              className="font-display text-4xl font-extrabold tracking-tight md:text-6xl"
            >
              La bonne voiture pour chaque trajet
            </h2>
            <ul className="mt-14 grid gap-px bg-brume/20 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((c) => (
                <li key={c.id} className="flex flex-col bg-nuit p-7">
                  <h3 className="font-display text-3xl font-bold">{c.name}</h3>
                  <p className="mt-2 min-h-12 text-brume">{c.example}</p>
                  <dl className="mt-6 space-y-1 font-mono text-sm text-brume">
                    <div className="flex justify-between">
                      <dt>Places</dt>
                      <dd>{c.seats}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>Bagages</dt>
                      <dd>{c.bags}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>Boîte</dt>
                      <dd>{c.gearbox}</dd>
                    </div>
                  </dl>
                  <p className="mt-8 font-mono text-xs text-brume">
                    à partir de
                  </p>
                  <p className="font-display text-4xl font-extrabold text-ambre-vif">
                    {euro(c.perDay)}
                    <span className="text-base font-normal text-brume">
                      {" "}
                      / jour
                    </span>
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-6 font-mono text-xs text-brume">
              Tarifs indicatifs, à confirmer avec l’agence.
            </p>
          </div>
        </section>

        <section aria-labelledby="deroule" className="bg-petrole px-5 py-24">
          <div className="mx-auto max-w-6xl">
            <h2
              id="deroule"
              className="mb-6 font-display text-4xl font-extrabold tracking-tight md:text-6xl"
            >
              De la demande aux clés
            </h2>
            <Road />
          </div>
        </section>

        <section
          id="reservation"
          aria-labelledby="titre-resa"
          className="bg-nuit px-5 py-24"
        >
          <div className="mx-auto max-w-6xl">
            <h2
              id="titre-resa"
              className="mb-12 font-display text-4xl font-extrabold tracking-tight md:text-6xl"
            >
              Calculez, puis réservez
            </h2>
            <Booking />
          </div>
        </section>

        <section aria-labelledby="faq" className="bg-graphite px-5 py-20">
          <div className="mx-auto max-w-3xl">
            <h2 id="faq" className="font-display text-3xl font-extrabold">
              Questions fréquentes
            </h2>
            <div className="mt-8 divide-y divide-brume/20">
              {faq.map((f) => (
                <details key={f.q} className="group py-4">
                  <summary className="cursor-pointer list-none font-display text-xl font-bold">
                    {f.q}
                  </summary>
                  <p className="mt-3 text-brume">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-nuit px-5 py-10 text-center text-sm text-brume">
        <p className="font-display text-xl font-extrabold text-craie">
          Valon<span className="text-ambre"> Car</span>
        </p>
        <p className="mt-2">
          Location de voitures · Citadines, berlines, SUV, premium
        </p>
      </footer>
    </>
  );
}
