# Premium Membership Upgrade

A Vercel-ready Next.js app that demonstrates a glassmorphism subscription upgrade flow for a video membership platform.

## Plans

- Free: 5 minutes
- Bronze: INR 10, 7 minutes
- Silver: INR 50, 10 minutes
- Gold: INR 100, unlimited

## What is included

- Premium modal with glassmorphism styling
- Side-by-side current plan vs upgrade plan comparison
- Watch-time progress indicator and plan caps
- Payment success state
- Invoice email payload generation after successful upgrade
- Optional Resend delivery through `/api/upgrade`

## Local setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Run the dev server:
   ```bash
   npm run dev
   ```
3. Open the app in the browser at the local Next.js URL.

## Email delivery

To send invoice emails, set `RESEND_API_KEY` and optionally `INVOICE_FROM_EMAIL` in the environment. Without those values the route still generates the invoice and logs the email payload.

## Deployment

This project is ready for Vercel deployment as a standard Next.js application.2

Demo live link
https://premium-membership-upgrade.vercel.app/
