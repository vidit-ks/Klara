# KLARA — Luxury Eyewear E-Commerce

> **"See Yourself Differently."**

A modern, responsive luxury eyewear storefront built with React, Vite, Tailwind CSS, Framer Motion, MediaPipe Face Landmarker, and optional Supabase persistence.

## Features

- **Editorial Brand Identity**: Bespoke SVG `KLARA` dual-aperture K monogram, warm ivory (`#F5F1E9`), deep charcoal (`#171717`), soft beige (`#EBE5D9`), and muted champagne gold (`#B69A72`) palette paired with `Cormorant Garamond` & `DM Sans`.
- **14-Piece Archive**: Curated sunglasses and optical frames with INR pricing, frame measurements, colour variants, quick-view modals, wishlist drawer, and filtering/sorting by category, silhouette, material, and finish.
- **Product Detail Experience**: Multi-angle galleries, playable product demonstration reels, technical sizing blueprint modal, and live Virtual Try-On entry points.
- **Live Virtual Try-On**: Real-time 468-point facial landmark tracking via `@mediapipe/tasks-vision` with silhouette/colour switching, scale & bridge adjustments, snapshot capture, and Studio Portrait fallback.
- **Face Shape Finder**: Facial proportion analyzer across Oval, Round, Square, Heart, and Diamond silhouettes supporting portrait upload, camera capture, and sample study.
- **Video Commerce**: Playable vertical fashion stories with interactive *Shop This Look* product pairing.
- **Cart & Test Checkout**: Promo codes (`KLARA10`, `ATELIER15`), inline variant switching, validated checkout form, and transparent Razorpay Test Mode demonstration flow.

## Local Development

```bash
npm install
npm run dev
```

## Optional Environment Variables

Copy `.env.example` to `.env` to enable Supabase persistence for newsletter signups and demonstration orders (otherwise gracefully uses `localStorage`):

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

## Build & Deployment

```bash
npm run build
```

Configured with `vercel.json` SPA rewrites for deployment on Vercel.
