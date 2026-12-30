# Media

Source MP4s are in `demos/`, optimized looping GIFs in `demos/previews/`, and captured stills in `demos/posters/`. The [showcase registry](../showcases.json) supplies their labels and paths. The [recording manifest](../demos/recordings.json) identifies the game versions and source commit of the last complete capture. Captures use fresh, write-isolated browser sessions, genuine player controls, and shipped artwork; a scripted playthrough is not an exhaustive playtest. No music or narration is embedded in the videos. The live arcade lobby has eight separate, original instrumental music loops in `assets/music/` and eight original illustrated environment backgrounds in `assets/worlds/`. Audio is opt-in, pauses for video playback, and changes with the selected theme.

## Reproduce the media

Install Node.js 20+, ffmpeg/ffprobe and Playwright Chromium:

```sh
npm ci
npx playwright install --with-deps chromium
node scripts/capture-showcases.cjs
node scripts/validate.mjs
```

The script serves the project locally, launches Chromium, creates six short gameplay clips and an arcade walkthrough, then renders the collection montage, posters, and optimized previews. It trims initial browser startup, validates playback and writes a recording manifest. The arcade uses these captured stills throughout its catalog, opens the videos with poster frames and versioned URLs, and offers a direct MP4 link. If a recording fails, the script exits nonzero instead of claiming a successful media update. Inspect the media before publication.

The **Capture current showcases** workflow can run on main manually and uploads reviewed media as an artifact. The explicitly configured feature review branch may receive a generated-media commit only after successful capture and inspection checks; no workflow pushes to main. Open a pull request and use the normal validation gate to publish generated assets. Artifacts expire after 14 days. The older **Build collection media** workflow remains the legacy montage renderer, not the recommended process for recording new gameplay.
