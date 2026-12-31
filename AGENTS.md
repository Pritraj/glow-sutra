# AGENTS.md

- Angular (current stable), standalone components, TypeScript strict, every route prerendered to static files (no server at run time: GoDaddy serves files only). Keep the existing design: change behaviour and content, not the look, unless a ticket says so.
- Only the build output is published. `npm run check` builds and tests, with no network.
- This repository is public. Never commit a password, key, FTP login, the real Apps Script password, patient names, phone numbers, addresses or patient photos.
- Never bind text from the Google Sheet or a visitor with `innerHTML`.
- Prices and discounts come from one place in the code; never repeat a price by hand.
