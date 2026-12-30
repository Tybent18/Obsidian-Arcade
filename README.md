# ◆ Obsidian Arcade

**Play the logic. Explore the possibilities.**

An independent browser-game portfolio by [Ty Bentley (@Tybent18)](https://github.com/Tybent18), exploring applied computer science through original interactive games. Built with HTML, CSS, JavaScript, Canvas and SVG. No runtime packages, accounts or dedicated backend.

[![Validation](https://github.com/Tybent18/Obsidian-Arcade/actions/workflows/validate.yml/badge.svg)](https://github.com/Tybent18/Obsidian-Arcade/actions/workflows/validate.yml)

[Launch arcade](https://tybent18.github.io/Obsidian-Arcade/) · [Showcase gallery](https://tybent18.github.io/Obsidian-Arcade/showcase.html) · [Game index](#game-index) · [Engineering highlights](#engineering-highlights) · [Run locally](#run-locally)

### Virtual arcade worlds
Choose from eight illustrated lobbies: Retro Genesis, Cyber Nexus, Brass Frontier, Orbital Horizon, Aether Grove, Void Atlas, Obsidian Elite and Monolith. Cabinet layout is the default; Library and Showcase remain available. Each background is original environment art, with real live game cards and current gameplay thumbnails over it. Select **Audio** to start the lobby's original instrumental soundtrack; use the adjacent volume slider. Audio requires a user gesture and pauses while a video is open or the tab is hidden. Switching themes switches the soundtrack.

Every game provides **Fullscreen** and **Exit to arcade** actions, including compact buttons in the immersive world or battle interface. Fullscreen expands and reflows the game UI to use the available screen without stretching the game board or canvas. When device fullscreen is blocked, menu-based games use an expanded browser view and immersive worlds retain their responsive viewport. Hive’s **Fit map** and **Fill map** adjust only its camera; its separate ⛶ control requests device fullscreen in the standalone game or the live showcase when permitted. If the preview denies fullscreen, use **Open standalone**. Press the fullscreen button again (or Escape where supported) to exit without restarting play. Spinfinity exposes Burst (Q), Dark (E), Raw (R), and Special Ability (F) actions at all times during battle. Availability, cost, cooldown and eligibility remain governed by the existing mechanics.

Player mode hides the source-navigation links; Developer mode merely displays public read-only GitHub links. GitHub collaborator and branch permissions are unchanged.

## Showcase gallery

[![Animated collection trailer](demos/previews/arcade-collection.gif)](demos/arcade-collection.mp4)

[Full collection video](demos/arcade-collection.mp4) · [Browser player](https://tybent18.github.io/Obsidian-Arcade/showcase.html)

### Interface & navigation

[![Animated interface walkthrough](demos/previews/arcade-interface.gif)](demos/arcade-interface.mp4)

[Full walkthrough](demos/arcade-interface.mp4) · [Interactive tour](https://tybent18.github.io/Obsidian-Arcade/showcase.html#tour)

Eight visual themes (luxury, cyberpunk, steampunk, futuristic, retro, fantasy, cosmic and minimalist), three catalog layouts, Player and Developer modes, search, category filters, favorites, recent launches, local milestones and optional original theme-specific music in the playable arcade. Showcase recordings are silent; select the GIF to open its MP4. The live arcade uses current gameplay screenshots and versioned recordings on every game card.

## Game index

| Game | Version | Genre | Computational focus | Explore |
| --- | --- | --- | --- | --- |
| [Chainbound](#chainbound-demo) | 0.3 | Elemental puzzle RPG | Grid adjacency, chain validation, combo scoring, gravity refill and legal-move generation. | [Play](https://tybent18.github.io/Obsidian-Arcade/games/chainbound/index.html) · [Source](games/chainbound/) · [Original](https://sololearn.com/compiler-playground/WYKF2q0cPd9c/) |
| [Evolutia](#evolutia-demo) | 0.6.1 | Creature life simulation | Connected 2.5D habitats, non-combat ecology, cooking, companion lodge, breeding and adaptive metamorphosis. | [Play](https://tybent18.github.io/Obsidian-Arcade/games/evolutia/index.html) · [Source](games/evolutia/) · [Original](https://sololearn.com/compiler-playground/Wsooo2d97mX5/) |
| [Hive Protocol](#hive-protocol-demo) | 0.5 | Autonomous colony simulator | Illustrated fantasy insect civilizations, 24 creature sprites, surface and underground habitats, autonomous agents, territory, research and adaptive rivals. | [Play](https://tybent18.github.io/Obsidian-Arcade/games/hive-protocol/index.html) · [Source](games/hive-protocol/) · [Original](https://sololearn.com/compiler-playground/WX9dTJZldV6s/) |
| [Numeria](#numeria-demo) | 0.3 | Mathematical combat RPG | 100 campaign stages, ten mathematical kingdoms, exact rational arithmetic, four mage classes, equipment, skills, and seven modes. | [Play](https://tybent18.github.io/Obsidian-Arcade/games/numeria/index.html) · [Source](games/numeria/) · [Original](https://sololearn.com/compiler-playground/WfVL4ty67jrj/) |
| [Paradox](#paradox-demo) | 0.3 | Gravity puzzle | 1,000 solver-verified campaign levels, 51 rotating daily puzzles, turn-based Sentinels, stateful obstacles, persistent crystal economy and reversible snapshots. | [Play](https://tybent18.github.io/Obsidian-Arcade/games/paradox/index.html) · [Source](games/paradox/) · [Original](https://sololearn.com/compiler-playground/WEQoyMiKj12B/) |
| [Spinfinity](#spinfinity-demo) | 0.9.2 | Spinning-top battle simulator | Vector motion, inverse-mass collision impulses, exponential friction and Canvas rendering. | [Play](https://tybent18.github.io/Obsidian-Arcade/games/spinfinity/index.html) · [Source](games/spinfinity/) · [Original](https://sololearn.com/compiler-playground/Wsk4FGwXqThV/) |

## Individual gameplay videos (A–Z)

The gameplay clips are captured from the actual browser games using scripted player inputs in isolated sessions. They highlight representative mechanics rather than demonstrating every campaign level. Videos are silent.
### Chainbound demo

**V0.3 — Elemental Awakening**

[![Chainbound animated gameplay preview](demos/previews/chainbound.gif)](demos/chainbound.mp4)

Six illustrated realms, 72 combat stages, three heroes, elemental chains and charged ultimates.

[Full video](demos/chainbound.mp4) · [Play](https://tybent18.github.io/Obsidian-Arcade/games/chainbound/index.html) · [Controls & details](docs/GAMES.md#chainbound) · [Source](games/chainbound/)

### Evolutia demo

**V0.6.1 — Living Ecosystem**

[![Evolutia animated gameplay preview](demos/previews/evolutia.gif)](demos/evolutia.mp4)

Eight connected fantasy habitats, animated companions, 24 scenic landmarks, wildlife friendships, cooking and breeding.

[Full video](demos/evolutia.mp4) · [Play](https://tybent18.github.io/Obsidian-Arcade/games/evolutia/index.html) · [Controls & details](docs/GAMES.md#evolutia) · [Source](games/evolutia/)

### Hive Protocol demo

**V0.5 — Living Civilizations**

[![Hive Protocol animated gameplay preview](demos/previews/hive-protocol.gif)](demos/hive-protocol.mp4)

Four fantasy species and biomes, autonomous colonies, surface and underground maps, research and seven objectives.

[Full video](demos/hive-protocol.mp4) · [Play](https://tybent18.github.io/Obsidian-Arcade/games/hive-protocol/index.html) · [Controls & details](docs/GAMES.md#hive-protocol) · [Source](games/hive-protocol/)

### Numeria demo

**V0.3 — Dominion Of Axioms**

[![Numeria animated gameplay preview](demos/previews/numeria.gif)](demos/numeria.mp4)

100 stages across ten mathematical kingdoms, four mage classes, exact arithmetic, seven modes and daily trials.

[Full video](demos/numeria.mp4) · [Play](https://tybent18.github.io/Obsidian-Arcade/games/numeria/index.html) · [Controls & details](docs/GAMES.md#numeria) · [Source](games/numeria/)

### Paradox demo

**V0.3 — Fractured Dimensions**

[![Paradox animated gameplay preview](demos/previews/paradox.gif)](demos/paradox.mp4)

1,000 solver-verified gravity puzzles, 100 themed regions, animated traveler, Rift Sentinels and limited hints.

[Full video](demos/paradox.mp4) · [Play](https://tybent18.github.io/Obsidian-Arcade/games/paradox/index.html) · [Controls & details](docs/GAMES.md#paradox) · [Source](games/paradox/)

### Spinfinity demo

**V0.9.2 — The Physics Of Power**

[![Spinfinity animated gameplay preview](demos/previews/spinfinity.gif)](demos/spinfinity.mp4)

24 stadiums, 166 battles per expedition, customizable spinning tops, seven practice gyms and animated special moves.

[Full video](demos/spinfinity.mp4) · [Play](https://tybent18.github.io/Obsidian-Arcade/games/spinfinity/index.html) · [Controls & details](docs/GAMES.md#spinfinity) · [Source](games/spinfinity/)

## Engineering highlights

- **Chainbound:** Versioned seeded generation, adjacency and chain validation, deterministic gravity refill, responsive encounter HUD, mission rewards, and 27 painted assets.
- **Evolutia:** Persistent seeded ecology, eight expansive continuously connected habitats, scenic discovery, animated creature gaits, minimal field HUD, regional recipes, playable companion lodge, eggs and breeding integrated with seven adaptive traits and branching metamorphosis.
- **Hive Protocol:** Illustrated fantasy insect civilizations, 24 creature sprites, surface and underground habitats, autonomous agents, territory, research and adaptive rivals.
- **Numeria:** 100 campaign stages, ten mathematical kingdoms, exact rational arithmetic, four mage classes, equipment, skills, and seven modes.
- **Paradox:** 1,000 solver-verified campaign levels, 51 rotating daily puzzles, turn-based Sentinels, stateful obstacles, persistent crystal economy and reversible snapshots.
- **Spinfinity:** Fixed-step collision physics, modular stat composition, arena-specific traction, seven ability families, active modules, 24-region Journey and faceplate mastery.

Simulation opponents use rule-based behavior, not trained machine-learning models. All six titles have completed their first major content and visual upgrades. Balance, accessibility, physical-device testing and further content remain areas for development. Arcade milestones measure launches and favorites, not in-game wins.

## Architecture

![Catalog and showcase architecture](docs/architecture.svg)

The catalog and showcase load separate JSON registries. Each game owns its HTML, styling and game state. Native browser APIs provide rendering, input and local persistence. The games remain independently playable.

## Testing and validation

Run `npm ci`, then `npm run validate` and `npm test` with Node.js 20+. The latest game-upgrade gate passed 67 deterministic mechanics/service tests and all five Playwright projects (Chromium, Firefox, WebKit, mobile Chromium and mobile WebKit). Browser coverage includes keyboard/touch controls, layout, storage, delayed SoloLearn-style initialization and gameplay. Paradox validation checks all 1,051 campaign/daily layouts. Device emulation is not physical-device certification. See [development documentation](docs/DEVELOPMENT.md) for the reproducible commands. CI status appears above.

## Run locally

```bash
git clone https://github.com/Tybent18/Obsidian-Arcade.git
cd Obsidian-Arcade
python -m http.server 8000
```

Open <http://localhost:8000>. No npm installation is necessary to play. Serve via HTTP so the browser can load the registries. Hosted Play links require a successful Pages deployment. Use a current desktop browser and F11 (Windows/Linux) or the browser’s fullscreen option for immersive play; individual controls are in the game guides. SoloLearn links are the original projects, not guaranteed mirrors of the current hosted releases. Game progress is saved locally in the browser, not synchronized between devices.

## Project documentation

[Game guides](docs/GAMES.md) · [Development](docs/DEVELOPMENT.md) · [Deployment](docs/DEPLOYMENT.md) · [Media](docs/MEDIA.md) · [Shared services](docs/SERVICES.md) · [Roadmap](ROADMAP.md) · [Changelog](CHANGELOG.md)

## Ownership

Original games and branding by Ty Bentley. All rights reserved. See [LICENSE](LICENSE).


