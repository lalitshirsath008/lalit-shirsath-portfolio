# Lalit Shirsath – Portfolio v2

Rebuilt portfolio for Lalit Shirsath (Data Analyst & AI Developer). It uses the same Firebase project and the same data as v1, so all content, the admin panel logins and My Corner posts carry over unchanged.

## Stack
- Next.js 16 (App Router, server rendering + 60 s ISR) and React 19
- Tailwind CSS 4, Motion (Framer Motion) animations, Lenis smooth scroll
- Firebase Auth + Firestore as the CMS (edited from `/admin`)
- Jack, the AI assistant: Groq (`openai/gpt-oss-120b`), streamed from `/api/jack`

## Features
- Hero with letter-by-letter reveal, aurora background, floating role chips, parallax photo and an inline "Ask AI" box
- Count-up stats, dual skill marquees plus animated proficiency bars
- Extra activities, sticky stacking project cards, a self-drawing experience timeline, education cards, certificate lightbox
- My Corner feed (`/corner`) with a photo carousel (swipe, keyboard), share links and deep links (`/corner#postId`)
- Jack chat: streaming answers, markdown, starter and follow-up questions, voice input (English / Marathi / Hindi), read-aloud replies, stop and new chat. It answers from the live Firestore content, so admin edits teach Jack too
- Ctrl/Cmd+K quick menu: jump to sections, copy email, download resume, or ask Jack anything
- Contact form (Formspree), copy email, WhatsApp, phone, socials
- Installable PWA with offline support, full SEO (metadata, Open Graph, JSON-LD, sitemap, robots)
- Images stored in Firestore are served from `/api/img/...` as cached image files, so pages stay fast

## Run locally
```bash
cp .env.example .env.local   # fill in the values
npm install
npm run dev
```

## Deploy on Vercel
1. Import this repo in Vercel (framework: Next.js).
2. Environment variables: the Firebase web config (`NEXT_PUBLIC_FIREBASE_*`; the old `VITE_FIREBASE_*` names also work) and `GROQ_API_KEY`.
3. Deploy. To keep the old URL, move the domain `lalit-shirsath-portfolio-008.vercel.app` (or your custom domain) to this project.

Firestore rules stay the same as v1: public read, writes only for signed-in users.
