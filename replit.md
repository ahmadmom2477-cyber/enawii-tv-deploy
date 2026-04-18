# ENAWII TELEVISION

## Overview

ENAWII TELEVISION is a full-stack IPTV streaming web application that lets users browse and watch live TV channels directly in the browser — no login required.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite + Tailwind CSS v4 (dark cinematic theme)
- **Backend**: Express 5 API server
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Video player**: hls.js for HLS stream playback
- **Build**: esbuild (CJS bundle)

## Features

- Browse live IPTV channels by category with search
- HLS video streaming directly in the browser (hls.js)
- .srt subtitle file upload support
- Program guide (EPG) per channel
- No login/registration required
- Fully responsive, dark TV-themed UI

## IPTV Provider

- **Host**: http://g-tv.cx:1991/
- **Username**: HAMIDI-NOUREDINE2
- **Password**: 8Jma2rUQvw

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/enawii-tv run dev` — run frontend locally

## Project Structure

- `artifacts/enawii-tv/` — React + Vite frontend
  - `src/pages/home.tsx` — Main channel browser (hero, categories, grid)
  - `src/pages/watch.tsx` — Video player page with sidebar
  - `src/pages/epg.tsx` — Electronic program guide
  - `src/components/hls-player.tsx` — HLS video player component
  - `src/components/channel-card.tsx` — Channel card for grid
  - `src/components/layout.tsx` — Navigation header
- `artifacts/api-server/src/` — Express API server
  - `src/routes/iptv.ts` — IPTV channel, stream, EPG routes
  - `src/lib/xtream.ts` — Xtream IPTV API client
- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth)
- `lib/api-client-react/` — Generated React Query hooks
- `lib/api-zod/` — Generated Zod schemas

## API Endpoints

- `GET /api/iptv/categories` — List all channel categories
- `GET /api/iptv/channels?category_id=&search=` — List channels
- `GET /api/iptv/stream/:id` — Get HLS stream URL for a channel
- `GET /api/iptv/epg/:id` — Get program guide for a channel
- `GET /api/iptv/featured` — Get featured/popular channels
