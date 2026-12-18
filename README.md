# Clear Days

A simple sober-day tracker — green, orange, red. Nothing else.

**[▶ Open the live app](https://soberapp-sable.vercel.app)**

## Features

- **One tap per day** — mark each day sober (green), a little (orange) or drank (red)
- **Month & year views** — a calendar and a yearly heatmap that make patterns obvious
- **Honest stats** — current streak, best streak, total sober days and percentage
- **Offline-first** — data lives in your browser first, so it works with no connection
- **Cloud sync** — sign in with Google (Supabase) to keep devices in sync
- **Installable PWA** — add it to your home screen, light and dark themes included

## Tech stack

- Vanilla HTML, CSS and JavaScript — a single `index.html`, no build step
- `localStorage` for offline-first storage
- [Supabase](https://supabase.com) for auth (Google sign-in) and cloud sync
- PWA manifest, deployed on [Vercel](https://vercel.com)

## Run locally

No dependencies and no build. Clone the repo and serve the folder over HTTP:

```bash
git clone https://github.com/Makeray/Soberapp.git
cd Soberapp
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Any static server works just as well, e.g. `npx serve .`

---

Built by [Dmitry Usenko](https://github.com/Makeray).
