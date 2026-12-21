# Valon Car

> **Concept demo.** A self-initiated design and engineering proposal, not affiliated with any real business. Names, prices and copy are placeholders.

Animated single-page site for Valon Car (car rental): fleet by category, an instant price
estimate that updates with the dates, and a booking-request form. Signature: a road that draws
itself as you scroll, with an amber dot as the car.

## Run

```
npm install
npm run dev      # http://localhost:3000
npm test         # pricing + booking validation tests
npm run lint
```

## Prices and copy

All copy, categories and the per-day prices are in `src/lib/content.ts`. They are placeholders
(39 / 59 / 79 / 149 EUR per day, 10% off from 7 days) and MUST be confirmed with the client.
Currency is EUR and the language is French as a default; country/city are not set yet.

## Hero image

`public/media/hero.png` is an AI-generated illustration (Higgsfield) and shows a recognisable
car model. Replace it with real fleet photos before launch. The page labels it as an illustration.

## Booking form

`POST /api/enquiry` validates input, has a honeypot and a simple rate limit. Set the variables in
`.env.example` to send real e-mail (Resend). Without them it replies "demo" and the UI says the
request was not sent.

## Deploy

Vercel (no custom domain yet): `vercel deploy --prod`. Add the env vars in the Vercel dashboard.
