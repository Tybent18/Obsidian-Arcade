# Changelog

## Fullscreen rendering quality
- Adapt Hive and Spinfinity drawing resolution to display size and pixel density, with bounded allocations. Preserve camera framing, simulation coordinates and controls.
- Tile Evolutia terrain more densely and draw scalable paths. Resize Chainbound effects with the arena and limit enlargement of Numeria’s 200-pixel portraits.

## Final fullscreen & pointer polish
- Reflow the six games for device fullscreen or expanded browser view, preserving the square puzzle cells and arena proportions.
- Separate Hive Protocol’s map camera from device fullscreen; allow the live tour to request fullscreen and offer a standalone link when denied.
- Prevent native text/image selection and drag on Evolutia’s terrain during rapid pointer input without disabling game controls.
- Cover fullscreen, resize, embedded permissions, input and progress preservation with browser regressions.

## Virtual worlds & immersive arcade controls
- Eight illustrated lobby environments and eight original theme-specific instrumental loops, with opt-in audio, volume and pause controls.
- Live, theme-matched arcade cabinets with current gameplay captures; Retro Genesis is the new default for fresh preferences.
- Fullscreen and return-to-arcade actions throughout all six games, including immersive modes.
- Spinfinity v0.9.2: dedicated Burst, Dark, Raw and Special Ability controls with Q/E/R/F shortcuts and visible locked states.
- Developer mode exposes public source links; no changes to repository permissions.


## Desktop & showcase polish

- Spinfinity V0.9.1: WASD and arrow controls, click/tap navigation, drag input, reliable focus and fullscreen with an immersive fallback.
- Eight selectable, persistent arcade art directions with themed panels, live gameplay screenshots, and demos on every game card.
- Re-recorded gameplay and interface showcases; versioned media URLs, poster frames and direct MP4 links.

## Portfolio refresh

- Align README, game guide, showcase registry, developer and media documentation with the six current game versions.
- Add reproducible browser-driven showcase capture, silent MP4 montage, optimized GIFs, recording metadata and stills.

## Completed major upgrade cycle

- Spinfinity V0.9.0 — World Circuit: 24 arenas and regions, 166-battle expeditions, seven practice gyms with 70 mastery drills per faceplate, modular workshop, Dark/Spirit progression and continuous Journey/replay.
- Evolutia V0.6.1 — Living Expanse: eight connected expanded habitats, immersive following camera, 24 landmarks, food preparation, companion roster, breeding and hatchery; in-game Field Guide explains progression.
- Chainbound V0.3 — Elemental Awakening: 72 floors across six illustrated realms, three heroes, beasts and guardians, seeded combat and responsive viewport-anchored results.

## Numeria V0.3 — Dominion of Axioms

- Expand to 100 campaign stages, ten mathematical kingdoms and guardian fights; add Academy, daily trials, Boss Rush, Survival and Sandbox alongside Endless.
- Add four illustrated mage classes, outfits, class ultimates, spells, persistent equipment, skill tree, consumables, crystals and campaign checkpoints.
- Use exact rational arithmetic, negative numbers, powers, roots, modular arithmetic, geometry formulas and inverse equations; enumerate attainable two- or three-rune targets and explain the mathematical concepts.
- Add browser and mechanics tests; preserve legacy best scores and arcade tour/reset isolation.
- Harden startup for separate-editor DOM timing and blocked storage, keep quick-start instructions visible, and diagnose initialization failures. Corrected SoloLearn build user-playtested.

## Paradox V0.3 — Infinite Fractures

- Preserve the original 21 puzzles and expand to 1,000 distinct solved campaign layouts, 100 themed regions, and 51 daily layouts (three per day in a shuffled 17-day cycle).
- Introduce a running traveler with smooth tile-to-tile motion, animated limbs, and portal-safe transitions; add keys and sealed doors, collapsing bridges, and clockwise gravity rotors; validate all 1,051 layouts and optimal scores with the shared solver.
- Add persistent three-hint allowances, crystals, four power-ups, first-clear milestone rewards and turn-based Rift Sentinels on every tenth campaign level. Preserve old campaign medals and existing arcade reset/tour protection.

## Hive Protocol V0.5 — Evolutia-style immersive world

- Replace viewport-sized canvas reallocations with a fixed 960 × 720 map surface, CSS camera and always-immersive stage; default to Fill near the player hive.
- Stop animation and simulation work during menus, manual pauses and hidden tabs; cap active drawing near 30 FPS. Keep native fullscreen optional and independent from map framing.
- Preserve the illustrated atlases, autonomous colony logic, and all objectives. Test camera geometry, frozen rendering, rotation, and fullscreen denial.

## Hive Protocol V0.4.1 — Fullscreen repair

- Fullscreen now expands the canvas edge-to-edge with floating HUD controls and automatically activates Fill; exit restores the previous camera.
- Use safe viewport immersion in embedded previews and when native fullscreen is unavailable or denied. Reconcile viewport changes after fullscreen and rotation transitions.
- Cover native entry/exit, blocked native requests, embedded previews, and camera coverage in browser regression tests.

## Hive Protocol V0.4 — Immersive battlefield

- Make the illustrated battlefield the default full-viewport interface, with compact resource, timer, layer and camera controls.
- Move settings, directives, research, colony statistics, map overlays and logs into a translucent pausing menu. Add keyboard dismissal, focus handling and optional native fullscreen.
- Fit the entire map or fill the viewport with an undistorted, pannable view; resize for phone rotation and show the inspector only when a map object is selected.
- Preserve autonomous gameplay rules and all V0.3 artwork; expand mobile/desktop regression coverage.

## Hive Protocol V0.3 — Living Civilizations

- Replace geometric markers with 24 original fantasy creature sprites, 16 illustrated props, four surface biomes and four underground biomes.
- Add zoom, panning and read-only creature, resource and nest inspection; depict chamber growth and discovered underground connections.
- Preserve seven objectives, five campaign missions and existing three evolution tiers; chambers are visual representations, not separately managed buildings.
- Add cross-browser artwork and camera regression coverage. Existing demo recording remains from the earlier version.

## Remaining game upgrades (V0.2 per title)

- Hive Protocol: Living Colonies adds two layers, four species, three resources, research, colony evolution, specialized agents, territory, seven scenario choices and a five-mission campaign.
- Numeria: Arithmancer’s Trials adds an 18-stage campaign, endless and practice modes, weaknesses, mastery, streaks, blessings and hints.
- Paradox: Fractured Dimensions adds 12 realities (21 total), new movement mechanics, daily/seeded challenges and local medals.
- Expand mechanics and browser regression tests; validate all new campaign puzzles and integrate Paradox medals with arcade storage. Existing demo recordings are retained pending refresh.

## v0.1.1 — Foundation Hardening

- Add deterministic game-rule and service regression tests, plus five browser/device profiles.
- Centralize versioned local storage, migration, recovery and reset; distinguish uncertain media status.
- Pin development dependencies and deploy the exact successfully validated commit.
- Route generated media through reviewed PRs; document shared-service contracts and upgrade milestones.


## v0.1.0 — Initial prototype collection

- Six original browser games with an alphabetical catalog, four themes, three layouts, player and developer modes, local milestones and guided showcase.
- Eight MP4 recordings and eight animated README previews.
- Repository hardening, recruiter-facing documentation, architecture diagram and unified media generation.
- Direct-launch tracking, isolated guided-tour sessions, featured-game preference preservation and Spinfinity keyboard controls.
- Static validation, Paradox solvability checks, browser smoke tests and automated Pages deployment.
