import { categories, type CategoryId } from "./content";
import { quote } from "./pricing";

export type Booking = {
  name: string;
  contact: string; // e-mail or phone
  category: CategoryId;
  pickup: string;
  dropoff: string;
  message: string;
};

export type BookingResult =
  | { ok: true; value: Booking }
  | { ok: false; errors: Partial<Record<keyof Booking, string>> };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[0-9 ().-]{8,18}$/;
const ids = categories.map((c) => c.id) as string[];

/** Validates untrusted input. Used by the API route (server) and by the form (client). */
export function validateBooking(
  input: unknown,
  today = new Date(),
): BookingResult {
  const raw = (input ?? {}) as Record<string, unknown>;
  const errors: Partial<Record<keyof Booking, string>> = {};

  const name = String(raw.name ?? "").trim();
  const contact = String(raw.contact ?? "").trim();
  const category = String(raw.category ?? "");
  const pickup = String(raw.pickup ?? "");
  const dropoff = String(raw.dropoff ?? "");
  const message = String(raw.message ?? "").trim();

  if (name.length < 2 || name.length > 80)
    errors.name = "Indiquez votre nom (2 à 80 caractères).";
  if (!(EMAIL.test(contact) || PHONE.test(contact)) || contact.length > 120) {
    errors.contact = "Indiquez un e-mail ou un numéro de téléphone valide.";
  }
  if (!ids.includes(category)) errors.category = "Choisissez une catégorie.";

  const startOfToday = Date.UTC(
    today.getUTCFullYear(),
    today.getUTCMonth(),
    today.getUTCDate(),
  );
  const startMs = Date.parse(`${pickup}T00:00:00Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(pickup) ||
    Number.isNaN(startMs) ||
    startMs < startOfToday
  ) {
    errors.pickup = "Choisissez une date de départ à venir.";
  }
  if (
    !errors.category &&
    !errors.pickup &&
    !quote(category as CategoryId, pickup, dropoff)
  ) {
    errors.dropoff =
      "La date de retour doit suivre le départ (90 jours maximum).";
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(dropoff)) {
    errors.dropoff = "Choisissez une date de retour.";
  }
  if (message.length > 1000)
    errors.message = "Message trop long (1000 caractères maximum).";

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    value: {
      name,
      contact,
      category: category as CategoryId,
      pickup,
      dropoff,
      message,
    },
  };
}
