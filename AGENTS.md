# AGENTS.md

- Plain HTML, CSS and JavaScript. No framework and no build step. Keep the existing design: change behaviour and content, not the look, unless a ticket says so.
- Only `site/` is published. Tests are in `test/`, run with `npm run check` (`node --test`), with no network.
- This repository is public. Never commit a password, key, FTP login, the real Apps Script password, patient names, phone numbers, addresses or patient photos.
- Show text from the Google Sheet or a visitor with `textContent`, never as HTML.
- Prices and discounts come from one place in the code; never repeat a price by hand.
