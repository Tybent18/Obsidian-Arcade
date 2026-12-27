# Development

Node.js 20+ (CI uses Node 22), Python 3. No dependencies are needed to play.

```sh
npm ci
npx playwright install chromium firefox webkit
npm run test:all
```

Use `npm run validate` for registry, link and Paradox solvability checks; `npm test` for seeded mechanics and service tests; `npm run test:browser` for Chromium, Firefox, WebKit and two mobile device profiles. Linux CI installs browser system dependencies via `--with-deps`. Device emulation is not physical-device certification.

## Add a game
1. Create `games/<slug>/index.html`, `style.css`, `script.js`. Include shared storage and launch tracking in that order.
2. Add metadata to games.json alphabetically, media to showcases.json, recordings/previews and game guide.
3. Add deterministic mechanics and browser coverage; check touch and keyboard input.
4. Regenerate media via the workflow, download the artifact and submit media in a reviewed PR.

See [shared service contracts](SERVICES.md).
