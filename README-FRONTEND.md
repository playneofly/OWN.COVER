# OWN Frontend

React + TypeScript + Vite frontend for the OWN command center.

## Local development
- Install dependencies: `npm install`
- Start development: `npm run dev`
- Production build: `npm run build`
- Output directory: `dist`

## Cloudflare Pages
Connect this repository to Cloudflare Pages with:
- Framework preset: Vite
- Build command: `npm run build`
- Build output directory: `dist`

The frontend currently uses illustrative preview data. It does not write to D1. The existing Worker API remains read-only and is integrated in phase two after the interface is reviewed.

## Phase-one scope
- Responsive command dashboard
- Network map preview with zoom, pan, search, and profile inspection
- Personnel, divisions, activity, and settings views
- Persian / English language switch with RTL / LTR layout
- Dark emerald command-center visual system