# IMDb Wrapped

A cinematic year-in-review experience for IMDb ratings. 100% private, client-side.

## Technical Stack

- **Framework**: Vite + React + Bun
- **Styling**: Tailwind CSS 4.0
- **Metadata**: TMDB API for posters and backdrops.
- **Image Capture**: `html-to-image` for generating shareable cards.

## Development

```bash
bun install
bun run dev
```

## Known Challenges & Roadmap

This project is a 100% client-side experiment. As such, it faces a few unique technical hurdles:

- **Web Share Consistency**: Some mobile apps (like Instagram/WhatsApp) strip text from the native share sheet. We've "burned" the website URL directly into shared images to ensure the link persists.
- **IMDb Data Access**: Due to strict CORS policies, we cannot fetch ratings directly from IMDb. Manual CSV export is currently required.
- **API Security**: The TMDB API key is currently client-side. For a full production scale, this should be hidden behind a proxy/worker.
- **Future Polish**: Planned support for PWA (Add to Home Screen), custom 404 pages, and optimized asset pre-loading.
