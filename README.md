# Glow Sutra

Website of the Glow Sutra clinic: an Angular site, prerendered to static files, hosted on GoDaddy, with bookings, orders and reviews kept in a Google Sheet through Apps Script (see `docs/setup-guide.md`).

- Only the build output is deployed.
- `npm run check` runs the tests.

## Run it on your computer

```bash
npm ci
npm run dev
```

This opens the site at http://localhost:4200 and reloads as you edit. `npm run build` makes the static files; `npm run check` builds and tests.
