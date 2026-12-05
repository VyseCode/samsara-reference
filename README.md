# Samsara Fleet Operations Reference

A local-only fleet operations dashboard inspired by modern fleet management software. It uses a clean operations layout with a static Bay Area fixture map, synthetic vehicle inventory, deterministic trips, driver score comparisons, maintenance work orders, a safety event inbox, and fleet analytics.

All fleet telemetry and people shown in this project are synthetic. Vehicle coordinates are static fixture points; route previews use allow-listed local fixtures. There is no live GPS, real driver PII, external map provider, cloud/telematics integration, dispatch, camera footage, or notification delivery.

## Local setup

Requirements: Node.js 20.9+, npm, and MongoDB running locally.

```bash
npm install
cp .env.example .env.local
npm run seed
npm run dev
```

Open [http://127.0.0.1:4054](http://127.0.0.1:4054). By default the app connects to `mongodb://127.0.0.1:27017/samsara_ref`. Override `MONGODB_URI` in `.env.local` if needed.

`npm run seed` performs idempotent upserts for the source-controlled TypeScript fixtures. It does not drop collections or delete records.

## Included workflows

- Browse, search, and filter 24 synthetic vehicles and 12 fictional drivers.
- Inspect fixed demo coordinates on a locally rendered map and inspect vehicle state, fuel, odometer, and usage.
- Browse 20 deterministic trips and trip timelines; preview only the three local route fixtures.
- Compare synthetic driver safety scores.
- Review, acknowledge, and resolve 12 safety events; event actions are stored in MongoDB.
- Create maintenance work orders and move them through scheduled, in-progress, and completed states.
- Filter fleet usage, trip, fuel, and safety analytics by 7-, 30-, and 90-day ranges. The selected range is stored in the local fleet config.
- View validation, loading, empty, retry, and error states.

## Checks

```bash
npm run lint
npm run typecheck
npm run build
npm run seed
npm run seed
npm run test:e2e
```

The Playwright smoke test uses the local production build on port 4054 and restores its temporary vehicle, event, config, and maintenance changes when the test ends.

## Local API

- `GET /api/dashboard?range=7d|30d|90d`
- `GET /api/vehicles?search=&state=`
- `PATCH /api/vehicles/:id`
- `GET /api/drivers?search=`
- `GET /api/trips?vehicleId=`
- `POST /api/trips/preview`
- `GET /api/events?status=all|open|acknowledged|resolved`
- `PATCH /api/events/:id`
- `GET|POST /api/maintenance`
- `PATCH /api/maintenance/:id`
- `GET /api/analytics?range=7d|30d|90d`
- `GET|PATCH /api/config`

The server binds to loopback by default. This is a reference implementation, not a production fleet or safety system.
This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
