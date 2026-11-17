import { validateBooking } from "@/lib/booking";
import { quote, euro } from "@/lib/pricing";

// Simple per-instance throttle. Good enough for a demo; use a shared store (Upstash/KV) for production.
const hits = new Map<string, number[]>();
const WINDOW_MS = 60_000;
const MAX_HITS = 5;

function tooMany(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_HITS;
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (tooMany(ip)) {
    return Response.json(
      { error: "Trop de demandes. Réessayez dans une minute." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Requête invalide." }, { status: 400 });
  }

  // Honeypot: real people never fill this hidden field. Pretend success so bots move on.
  if (
    typeof body === "object" &&
    body !== null &&
    (body as Record<string, unknown>).website
  ) {
    return Response.json({ status: "sent" });
  }

  const result = validateBooking(body);
  if (!result.ok) {
    return Response.json(
      { error: "Formulaire incomplet.", fields: result.errors },
      { status: 422 },
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.BOOKING_TO_EMAIL;
  const from = process.env.BOOKING_FROM_EMAIL;

  // No mail provider configured: say so honestly instead of pretending the request was delivered.
  if (!apiKey || !to || !from) {
    return Response.json({ status: "demo" });
  }

  const b = result.value;
  const q = quote(b.category, b.pickup, b.dropoff);
  const text = [
    "Nouvelle demande de réservation Valon Car",
    `Nom: ${b.name}`,
    `Contact: ${b.contact}`,
    `Catégorie: ${b.category}`,
    `Du ${b.pickup} au ${b.dropoff}${q ? ` (${q.days} jours, estimation ${euro(q.total)})` : ""}`,
    `Message: ${b.message || "(aucun)"}`,
  ].join("\n");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to,
      subject: `Réservation ${b.category} - ${b.name}`,
      text,
    }),
  });

  if (!res.ok) {
    return Response.json(
      { error: "L’envoi a échoué. Réessayez plus tard." },
      { status: 502 },
    );
  }
  return Response.json({ status: "sent" });
}
