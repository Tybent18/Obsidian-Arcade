# Development

Use Node.js 20+ and Python 3. Run `node scripts/validate.mjs`. For browser tests, install the development-only runner with `npm install --no-save --package-lock=false @playwright/test@1.56.1`, then `npx playwright install chromium` and `npx playwright test`.

## Add a game

1. Create `games/<slug>/index.html`, `style.css` and `script.js`. Include shared navigation and launch tracking.
2. Add its metadata to `games.json` alphabetically, and its media to `showcases.json`.
3. Upload the MP4 and GIF, update the public game index and game guide, and run validation.
4. Run the collection media workflow to regenerate the trailer and previews when needed.
5. Check desktop and mobile controls.
