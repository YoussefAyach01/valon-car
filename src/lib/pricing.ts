import { categories, WEEK_DISCOUNT, type CategoryId } from "./content";

export type Quote = {
  days: number;
  perDay: number;
  subtotal: number;
  discount: number;
  total: number;
};

const DAY_MS = 24 * 60 * 60 * 1000;

/** Parses YYYY-MM-DD as a UTC date; returns null if the text is not a real date. */
function parseDay(value: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const t = Date.parse(`${value}T00:00:00Z`);
  return Number.isNaN(t) ? null : t;
}

/**
 * Price for a rental. A rental from the 1st to the 3rd counts 3 days (inclusive),
 * because the car is kept on all three dates. Returns null when the input is not usable.
 */
export function quote(
  category: CategoryId,
  pickup: string,
  dropoff: string,
): Quote | null {
  const cat = categories.find((c) => c.id === category);
  const start = parseDay(pickup);
  const end = parseDay(dropoff);
  if (!cat || start === null || end === null || end < start) return null;

  const days = Math.round((end - start) / DAY_MS) + 1;
  if (days > 90) return null;
  const subtotal = days * cat.perDay;
  const discount =
    days >= WEEK_DISCOUNT.fromDays
      ? Math.round(subtotal * WEEK_DISCOUNT.rate)
      : 0;
  return {
    days,
    perDay: cat.perDay,
    subtotal,
    discount,
    total: subtotal - discount,
  };
}

export function euro(n: number): string {
  return new Intl.NumberFormat("fr-BE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(n);
}
