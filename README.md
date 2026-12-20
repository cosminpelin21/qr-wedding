# QR Wedding Photo Album

> A multi-event web app for collecting and sharing wedding photos through scannable QR codes—no guest accounts required.

---

## Overview

Guests simply scan the QR code at their table to open the event's gallery and upload photos directly from their phone. Every event runs on a single deployment and Supabase Storage bucket, neatly isolated via the `?event=<slug>` URL parameter.

## Key Highlights

- **Frictionless guest experience** — Instant access to upload multiple photos, take new ones on the spot, browse the gallery, and view images in fullscreen.
- **Protected Admin Dashboard (`?admin=1`)** — Email/password login via Supabase Auth to create events, manage existing albums, copy links, and generate printable QR codes.
- **Scalable multi-event setup** — Launch new wedding albums in seconds without creating new projects or redeploying.

## Tech Stack

`React` · `Vite` · `Supabase (Postgres, Storage, Auth)` · `qrcode` · `Vercel`
