"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { categories, type CategoryId } from "@/lib/content";
import { validateBooking, type Booking as BookingData } from "@/lib/booking";
import { euro, quote } from "@/lib/pricing";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent" }
  | { kind: "demo" }
  | { kind: "error"; message: string };

const field =
  "mt-2 w-full border-b-2 border-brume/40 bg-transparent py-2 text-lg text-craie placeholder:text-brume focus:border-ambre-vif focus:outline-none";
const label =
  "block font-mono text-xs tracking-widest text-ambre-vif uppercase";

function isoToday(offsetDays = 0): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

export function Booking() {
  const [category, setCategory] = useState<CategoryId>("berline");
  // Dates start empty and are filled in the browser: reading "today" during
  // server pre-rendering is not allowed (and would freeze the build date).
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [minDate, setMinDate] = useState("");
  /* eslint-disable react-hooks/set-state-in-effect -- "today" only exists in the browser; one-time init */
  useEffect(() => {
    setMinDate(isoToday());
    setPickup(isoToday(7));
    setDropoff(isoToday(10));
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [errors, setErrors] = useState<
    Partial<Record<keyof BookingData, string>>
  >({});

  const q = useMemo(
    () => quote(category, pickup, dropoff),
    [category, pickup, dropoff],
  );

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const checked = validateBooking(data);
    if (!checked.ok) {
      setErrors(checked.errors);
      return;
    }
    setErrors({});
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = (await res.json()) as {
        status?: string;
        error?: string;
        fields?: typeof errors;
      };
      if (res.ok && json.status === "sent") setStatus({ kind: "sent" });
      else if (res.ok && json.status === "demo") setStatus({ kind: "demo" });
      else {
        if (json.fields) setErrors(json.fields);
        setStatus({
          kind: "error",
          message: json.error ?? "Une erreur est survenue. Réessayez.",
        });
      }
    } catch {
      setStatus({
        kind: "error",
        message: "Connexion impossible. Vérifiez votre réseau et réessayez.",
      });
    }
  }

  if (status.kind === "sent") {
    return (
      <p role="status" className="font-display text-3xl font-bold">
        Demande envoyée. Nous vous répondons avec la disponibilité.
      </p>
    );
  }
  if (status.kind === "demo") {
    return (
      <p role="status" className="font-display text-2xl font-bold">
        Votre demande est valide, mais ce site est une démonstration : elle n’a
        pas été envoyée.
      </p>
    );
  }

  const err = (k: keyof BookingData) =>
    errors[k] ? (
      <span id={`err-${k}`} className="mt-1 block text-sm text-[#ffb4a8]">
        {errors[k]}
      </span>
    ) : null;
  const aria = (k: keyof BookingData) => ({
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `err-${k}` : undefined,
  });

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_22rem]">
      <form
        onSubmit={onSubmit}
        noValidate
        className="grid gap-6 sm:grid-cols-2"
      >
        <div className="absolute -left-[9999px]" aria-hidden="true">
          <label htmlFor="website">Ne pas remplir</label>
          <input id="website" name="website" tabIndex={-1} autoComplete="off" />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="category" className={label}>
            Catégorie
          </label>
          <select
            id="category"
            name="category"
            value={category}
            onChange={(e) => setCategory(e.target.value as CategoryId)}
            className={`${field} bg-nuit`}
            {...aria("category")}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {err("category")}
        </div>
        <div>
          <label htmlFor="pickup" className={label}>
            Départ
          </label>
          <input
            id="pickup"
            name="pickup"
            type="date"
            min={minDate || undefined}
            value={pickup}
            onChange={(e) => setPickup(e.target.value)}
            className={`${field} [color-scheme:dark]`}
            {...aria("pickup")}
          />
          {err("pickup")}
        </div>
        <div>
          <label htmlFor="dropoff" className={label}>
            Retour
          </label>
          <input
            id="dropoff"
            name="dropoff"
            type="date"
            min={pickup}
            value={dropoff}
            onChange={(e) => setDropoff(e.target.value)}
            className={`${field} [color-scheme:dark]`}
            {...aria("dropoff")}
          />
          {err("dropoff")}
        </div>
        <div>
          <label htmlFor="name" className={label}>
            Nom
          </label>
          <input
            id="name"
            name="name"
            autoComplete="name"
            className={field}
            {...aria("name")}
          />
          {err("name")}
        </div>
        <div>
          <label htmlFor="contact" className={label}>
            E-mail ou téléphone
          </label>
          <input
            id="contact"
            name="contact"
            autoComplete="email"
            className={field}
            {...aria("contact")}
          />
          {err("contact")}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="message" className={label}>
            Précisions (facultatif)
          </label>
          <textarea
            id="message"
            name="message"
            rows={3}
            className={field}
            {...aria("message")}
          />
          {err("message")}
        </div>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={status.kind === "sending"}
            className="bg-ambre px-8 py-4 font-display text-base font-bold tracking-wide text-nuit uppercase transition hover:bg-ambre-vif disabled:opacity-60"
          >
            {status.kind === "sending"
              ? "Envoi en cours"
              : "Envoyer ma demande"}
          </button>
          {status.kind === "error" && (
            <p role="alert" className="mt-4 text-[#ffb4a8]">
              {status.message}
            </p>
          )}
        </div>
      </form>

      <aside
        aria-live="polite"
        className="h-fit border border-brume/30 bg-petrole p-6"
      >
        <p className="font-mono text-xs tracking-widest text-ambre-vif uppercase">
          Votre estimation
        </p>
        {q ? (
          <>
            <p className="mt-4 font-display text-6xl font-extrabold">
              {euro(q.total)}
            </p>
            <dl className="mt-6 space-y-2 font-mono text-sm text-brume">
              <div className="flex justify-between">
                <dt>
                  {q.days} jour{q.days > 1 ? "s" : ""} × {euro(q.perDay)}
                </dt>
                <dd>{euro(q.subtotal)}</dd>
              </div>
              {q.discount > 0 && (
                <div className="flex justify-between text-ambre-vif">
                  <dt>Remise longue durée</dt>
                  <dd>−{euro(q.discount)}</dd>
                </div>
              )}
            </dl>
            <p className="mt-6 text-sm text-brume">
              Tarif indicatif, confirmé avec la disponibilité.
            </p>
          </>
        ) : (
          <p className="mt-4 text-brume">
            Choisissez un retour après le départ (90 jours maximum).
          </p>
        )}
      </aside>
    </div>
  );
}
