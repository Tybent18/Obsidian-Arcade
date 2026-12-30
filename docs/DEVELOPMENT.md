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

## Current compatibility and release process

- Use separate HTML/CSS/JS editors for SoloLearn exports; keep all three from the same release, inline the required scripts and preserve their dependency order. Prefer local/hosted arcade for complete asset bundles. Test delayed markup and unavailable storage before sharing a split export.
- Local mechanics gate: 67 tests at the Numeria merge; static validation checks 1,051 Paradox campaign/daily designs. The five browser profiles are Chromium, Firefox, WebKit, mobile Chromium and mobile WebKit. Emulation does not certify all real devices.
- Work on a branch, open a PR, review the rendered media and pass the required validation gate before merging. Verify the Pages deployment after merge. See [media capture](MEDIA.md).

## Fullscreen and world-input regression checks

Run `npm run test:browser -- tests/fullscreen.spec.cjs` for wide-menu reflow, native and denied fullscreen, exit/state preservation, Spinfinity's setup-to-battle transition, Hive device fullscreen in the live tour, and Evolutia world selection/drag prevention. The existing Hive regression tests also cover standalone framing, zoom, pause state and denied fullscreen.

Manual checks on a laptop, large monitor, and phone (portrait and landscape): enter fullscreen from each title, confirm the game surface preserves its aspect ratio and the controls remain reachable (scroll for tall setup/guide content), then exit without losing your current selections. In Hive, try Fit map and Fill map separately and open the standalone link if embedded device fullscreen is denied. Double-click Evolutia's terrain and creature labels, then walk using click/tap, WASD/arrows and the joystick. Text on the world surface must not be selected, but menu fields remain editable. Native fullscreen support depends on browser and iframe permissions; expanded view is not a claim of device fullscreen.
