# ◆ Obsidian Arcade

**Play the logic. Explore the possibilities.**

An expanding browser-game portfolio by [Ty Bentley (@Tybent18)](https://github.com/Tybent18). Six original V0.1 prototypes explore different computational ideas through interactive gameplay. Built with vanilla HTML, CSS, JavaScript, SVG and Canvas — no build step, dedicated server, external runtime dependencies or accounts.

[Open the arcade (after Pages is enabled)](https://tybent18.github.io/Obsidian-Arcade/) · [Watch demos](#showcase-gallery) · [Game index](#game-index) · [For recruiters](#for-recruiters) · [Run locally](#run-locally) · [Add a game](#add-a-game)

## Game index

All titles are listed alphabetically. Jump directly to a game, browse its implementation, or play its original SoloLearn edition. Hosted Play links require GitHub Pages to be enabled.

| Game | Genre | Computational focus | Links |
| --- | --- | --- | --- |
| [Chainbound](#chainbound) | Elemental puzzle RPG | Grid adjacency, combo multipliers, gravity refill, guaranteed available moves, character abilities. | [Play](https://tybent18.github.io/Obsidian-Arcade/games/chainbound/index.html) · [Details](https://tybent18.github.io/Obsidian-Arcade/?game=chainbound) · [Source](games/chainbound/) · [SoloLearn](https://sololearn.com/compiler-playground/WYKF2q0cPd9c/) · [Demo](#chainbound-demo) |
| [Evolutia](#evolutia) | Adaptive creature RPG | Deterministic trait accumulation, branching and hybrid evolution, dynamic SVG art. | [Play](https://tybent18.github.io/Obsidian-Arcade/games/evolutia/index.html) · [Details](https://tybent18.github.io/Obsidian-Arcade/?game=evolutia) · [Source](games/evolutia/) · [SoloLearn](https://sololearn.com/compiler-playground/Wsooo2d97mX5/) · [Demo](#evolutia-demo) |
| [Hive Protocol](#hive-protocol) | Autonomous colony simulator | Multi-agent behaviors, shared resource discovery, pheromone grid with exponential decay, adaptive rival policy. | [Play](https://tybent18.github.io/Obsidian-Arcade/games/hive-protocol/index.html) · [Details](https://tybent18.github.io/Obsidian-Arcade/?game=hive-protocol) · [Source](games/hive-protocol/) · [SoloLearn](https://sololearn.com/compiler-playground/WX9dTJZldV6s/) · [Demo](#hive-protocol-demo) |
| [Numeria](#numeria) | Mathematical combat RPG | Integer arithmetic validation, primality and divisibility, achievable target enumeration, local best score. | [Play](https://tybent18.github.io/Obsidian-Arcade/games/numeria/index.html) · [Details](https://tybent18.github.io/Obsidian-Arcade/?game=numeria) · [Source](games/numeria/) · [SoloLearn](https://sololearn.com/compiler-playground/WfVL4ty67jrj/) · [Demo](#numeria-demo) |
| [Paradox](#paradox) | Gravity puzzle | Deterministic state transitions, breadth-first search, bitmask collectibles, snapshot rewind and cycle detection. | [Play](https://tybent18.github.io/Obsidian-Arcade/games/paradox/index.html) · [Details](https://tybent18.github.io/Obsidian-Arcade/?game=paradox) · [Source](games/paradox/) · [SoloLearn](https://sololearn.com/compiler-playground/WEQoyMiKj12B/) · [Demo](#paradox-demo) |
| [Spinfinity](#spinfinity) | Spinning-top battle simulator | Vector movement, inverse-mass collision impulses, exponential friction, stamina and Canvas particles. | [Play](https://tybent18.github.io/Obsidian-Arcade/games/spinfinity/index.html) · [Details](https://tybent18.github.io/Obsidian-Arcade/?game=spinfinity) · [Source](games/spinfinity/) · [SoloLearn](https://sololearn.com/compiler-playground/Wsk4FGwXqThV/) · [Demo](#spinfinity-demo) |

## For players

### Customize the arcade

- **Themes:** Obsidian Elite (default), Cyber Nexus, Retro Genesis and Monolith.
- **Layouts:** Showcase (default), Library and Cabinets. The game selection stays alphabetical in all layouts; a separate featured panel can highlight any game.
- **Experience:** Player mode emphasizes gameplay; Developer mode adds technical notes and source links to the catalog. Every game also has a shareable Details view with controls and engineering notes.
- **Personal library:** Favorites, recent launches and five local achievement milestones. These do not represent in-game saves or wins.
- **Surprise me:** Launch a random game from the active filters.
- **Audio:** Optional original synthesized ambient tones. Audio is off at each page load and requires an explicit click; it pauses when the tab is hidden or a trailer is playing.
- **Covers:** Original game-specific SVG illustrations with reduced-motion-aware hover effects. These are abstract covers, not gameplay screenshots.

Theme, layout, experience and manually selected featured game preferences persist locally. Demo buttons appear only for published MP4 files.


Open the arcade, search or filter the A–Z catalog, and choose a game. Games are designed for modern desktop and mobile browsers. Favorites are stored in your browser; Numeria also stores a local best score. Other progress is generally session-based. These are prototypes: balance, content and accessibility will continue to evolve.

## Game guides

### Chainbound

**Elemental puzzle RPG · V0.1**

Connect matching elements to cast attacks, shields, healing and ultimates.

**How to play:** Drag adjacent matching tiles, including diagonals; or use tap mode and Cast Chain. Choose a hero before playing.

**Engineering focus:** Grid adjacency, combo multipliers, gravity refill, guaranteed available moves, character abilities.

[Play](https://tybent18.github.io/Obsidian-Arcade/games/chainbound/index.html) · [Details](https://tybent18.github.io/Obsidian-Arcade/?game=chainbound) · [HTML](games/chainbound/index.html) · [CSS](games/chainbound/style.css) · [JavaScript](games/chainbound/script.js) · [Original SoloLearn project](https://sololearn.com/compiler-playground/WYKF2q0cPd9c/) · [Back to game index](#game-index)

### Evolutia

**Adaptive creature RPG · V0.1**

Train, explore and battle to evolve a creature through behavioral imprints.

**How to play:** Train traits, explore habitats, manage vitality and stamina, and challenge wild creatures. Evolution occurs at 8 and 24 imprints.

**Engineering focus:** Deterministic trait accumulation, branching and hybrid evolution, dynamic SVG art.

[Play](https://tybent18.github.io/Obsidian-Arcade/games/evolutia/index.html) · [Details](https://tybent18.github.io/Obsidian-Arcade/?game=evolutia) · [HTML](games/evolutia/index.html) · [CSS](games/evolutia/style.css) · [JavaScript](games/evolutia/script.js) · [Original SoloLearn project](https://sololearn.com/compiler-playground/Wsooo2d97mX5/) · [Back to game index](#game-index)

### Hive Protocol

**Autonomous colony simulator · V0.1**

Guide autonomous agents using high-level directives instead of individual commands.

**How to play:** Choose directives and monitor workers, scouts and guards. Reach 360 food, defeat the rival queen, or lead after 120 seconds.

**Engineering focus:** Multi-agent behaviors, shared resource discovery, pheromone grid with exponential decay, adaptive rival policy.

[Play](https://tybent18.github.io/Obsidian-Arcade/games/hive-protocol/index.html) · [Details](https://tybent18.github.io/Obsidian-Arcade/?game=hive-protocol) · [HTML](games/hive-protocol/index.html) · [CSS](games/hive-protocol/style.css) · [JavaScript](games/hive-protocol/script.js) · [Original SoloLearn project](https://sololearn.com/compiler-playground/WX9dTJZldV6s/) · [Back to game index](#game-index)

### Numeria

**Mathematical combat RPG · V0.1**

Construct equations and exploit numerical properties to cast strategic spells.

**How to play:** Select two separate number runes, an operator and a spell. Match the resonance target and charge Infinity Break.

**Engineering focus:** Integer arithmetic validation, primality and divisibility, achievable target enumeration, local best score.

[Play](https://tybent18.github.io/Obsidian-Arcade/games/numeria/index.html) · [Details](https://tybent18.github.io/Obsidian-Arcade/?game=numeria) · [HTML](games/numeria/index.html) · [CSS](games/numeria/style.css) · [JavaScript](games/numeria/script.js) · [Original SoloLearn project](https://sololearn.com/compiler-playground/WfVL4ty67jrj/) · [Back to game index](#game-index)

### Paradox

**Gravity puzzle · V0.1**

Shift gravity, collect shards, traverse portals and escape nine realities.

**How to play:** Swipe or use arrow keys/buttons. Z rewinds, R resets; Hint suggests an optimal next shift.

**Engineering focus:** Deterministic state transitions, breadth-first search, bitmask collectibles, snapshot rewind and cycle detection.

[Play](https://tybent18.github.io/Obsidian-Arcade/games/paradox/index.html) · [Details](https://tybent18.github.io/Obsidian-Arcade/?game=paradox) · [HTML](games/paradox/index.html) · [CSS](games/paradox/style.css) · [JavaScript](games/paradox/script.js) · [Original SoloLearn project](https://sololearn.com/compiler-playground/WEQoyMiKj12B/) · [Back to game index](#game-index)

### Spinfinity

**Spinning-top battle simulator · V0.1**

Battle spinning tops using directional dashes, collision physics and charged abilities.

**How to play:** Choose a top, launch or swipe to launch; swipe again to dash. Activate a charged special. Win by ring-out or spin finish.

**Engineering focus:** Vector movement, inverse-mass collision impulses, exponential friction, stamina and Canvas particles.

[Play](https://tybent18.github.io/Obsidian-Arcade/games/spinfinity/index.html) · [Details](https://tybent18.github.io/Obsidian-Arcade/?game=spinfinity) · [HTML](games/spinfinity/index.html) · [CSS](games/spinfinity/style.css) · [JavaScript](games/spinfinity/script.js) · [Original SoloLearn project](https://sololearn.com/compiler-playground/Wsk4FGwXqThV/) · [Back to game index](#game-index)


## For recruiters

This collection demonstrates six independent applications of software engineering and computer science:

- **Chainbound:** grid algorithms, eight-neighbor adjacency, chain validation, board regeneration and turn-based state.
- **Evolutia:** deterministic adaptive state transitions, behavior-driven specialization and hybridization.
- **Hive Protocol:** autonomous multi-agent simulation, shared resource discovery, exponential pheromone decay and adaptive rival decisions.
- **Numeria:** constrained integer arithmetic, number-property bonuses and enumeration of reachable targets.
- **Paradox:** shared deterministic physics for gameplay and optimal hints using breadth-first search over position, collected-shard bitmask and gate state.
- **Spinfinity:** vector math, mass-dependent impulses, friction, stamina depletion, autonomous steering and real-time Canvas rendering.

Architecture: a static catalog separated from isolated game implementations. Each game owns its HTML, styling and state; adding a game requires no changes to the homepage. Native browser APIs handle input, rendering, and local persistence where implemented. No claims of machine learning, networking or production-scale testing are made.

## Repository layout

```text
Obsidian-Arcade/
├── index.html              # A–Z catalog
├── showcase.html           # Video gallery and live guided tour
├── showcases.json          # Media registry
├── games.json              # Game registry
├── assets/                 # Arcade UI, shared navigation, original covers
│   └── covers/             # Game-specific SVG illustrations
├── demos/                  # Optional MP4 gameplay showcase files
├── games/
│   ├── chainbound/
│   ├── evolutia/
│   ├── hive-protocol/
│   ├── numeria/
│   ├── paradox/
│   └── spinfinity/
└── scripts/
    └── validate.mjs        # Registry and JavaScript checks
```

## Run locally

```bash
git clone https://github.com/Tybent18/Obsidian-Arcade.git
cd Obsidian-Arcade
python -m http.server 8000
```

Open <http://localhost:8000>. Use an HTTP server rather than opening index.html directly, because the catalog fetches games.json. No npm install is required. To validate the project with Node.js 18 or newer, run `node scripts/validate.mjs`.

## Deploy

In this repository, open **Settings → Pages → Build and deployment**, select **Deploy from a branch**, then **main / (root)** and Save. Once deployment succeeds, the arcade is available at https://tybent18.github.io/Obsidian-Arcade/. GitHub Pages is intended here for a free portfolio; commercial hosting can be moved to a suitable provider without changing game architecture.

## Add a game

1. Create `games/your-game/index.html`, `style.css` and `script.js`.
2. Add an object to `games.json` following an existing record, with unique slug, title, category, description, controls, technical notes, version, path and original link. Optional `demo` points to a local MP4, `cover` to a local SVG/image, and `tagline` and `hook` provide additional card copy. Missing covers use the game icon.
3. Link the shared navigation stylesheet and add a return link to the arcade.
4. Run `node scripts/validate.mjs`, test the game in a browser, then commit and push.
5. Add the new game to this README's alphabetical index and guide section.

The homepage sorts the registry alphabetically automatically. Favorites are scoped to the browser and use stable game slugs.

## Showcase gallery

[Open the interactive video gallery](https://tybent18.github.io/Obsidian-Arcade/showcase.html) · [Live guided interface tour](https://tybent18.github.io/Obsidian-Arcade/showcase.html#tour)

Eight animated GIF previews loop directly in this README. Select a preview or its Watch MP4 link for the full video. The hosted gallery also provides full video playback.

### Arcade walkthrough and collection

#### Obsidian Arcade — Complete Game Collection

Six games. Six computational ideas. One arcade.

[![Obsidian Arcade collection trailer preview](demos/previews/arcade-collection.gif)](https://tybent18.github.io/Obsidian-Arcade/demos/arcade-collection.mp4)

[Watch MP4](https://tybent18.github.io/Obsidian-Arcade/demos/arcade-collection.mp4) · [Repository video](demos/arcade-collection.mp4)

#### Obsidian Arcade — Interface & Navigation

[![Animated preview of the Obsidian Arcade interface](demos/previews/arcade-interface.gif)](https://tybent18.github.io/Obsidian-Arcade/demos/arcade-interface.mp4)

[Watch MP4](https://tybent18.github.io/Obsidian-Arcade/demos/arcade-interface.mp4) · [Repository video](demos/arcade-interface.mp4) · [Interactive tour](https://tybent18.github.io/Obsidian-Arcade/showcase.html#tour)

### Individual gameplay videos (A–Z)

[Chainbound](#chainbound-demo) · [Evolutia](#evolutia-demo) · [Hive Protocol](#hive-protocol-demo) · [Numeria](#numeria-demo) · [Paradox](#paradox-demo) · [Spinfinity](#spinfinity-demo)

#### Chainbound demo

[![Chainbound animated gameplay preview](demos/previews/chainbound.gif)](https://tybent18.github.io/Obsidian-Arcade/demos/chainbound.mp4)

[Watch MP4](https://tybent18.github.io/Obsidian-Arcade/demos/chainbound.mp4) · [Repository video](demos/chainbound.mp4) · [Play game](https://tybent18.github.io/Obsidian-Arcade/games/chainbound/index.html) · [Game guide](#chainbound) · [Game source](games/chainbound/)

[Back to gameplay video index](#individual-gameplay-videos-az)

#### Evolutia demo

[![Evolutia animated gameplay preview](demos/previews/evolutia.gif)](https://tybent18.github.io/Obsidian-Arcade/demos/evolutia.mp4)

[Watch MP4](https://tybent18.github.io/Obsidian-Arcade/demos/evolutia.mp4) · [Repository video](demos/evolutia.mp4) · [Play game](https://tybent18.github.io/Obsidian-Arcade/games/evolutia/index.html) · [Game guide](#evolutia) · [Game source](games/evolutia/)

[Back to gameplay video index](#individual-gameplay-videos-az)

#### Hive Protocol demo

[![Hive Protocol animated gameplay preview](demos/previews/hive-protocol.gif)](https://tybent18.github.io/Obsidian-Arcade/demos/hive-protocol.mp4)

[Watch MP4](https://tybent18.github.io/Obsidian-Arcade/demos/hive-protocol.mp4) · [Repository video](demos/hive-protocol.mp4) · [Play game](https://tybent18.github.io/Obsidian-Arcade/games/hive-protocol/index.html) · [Game guide](#hive-protocol) · [Game source](games/hive-protocol/)

[Back to gameplay video index](#individual-gameplay-videos-az)

#### Numeria demo

[![Numeria animated gameplay preview](demos/previews/numeria.gif)](https://tybent18.github.io/Obsidian-Arcade/demos/numeria.mp4)

[Watch MP4](https://tybent18.github.io/Obsidian-Arcade/demos/numeria.mp4) · [Repository video](demos/numeria.mp4) · [Play game](https://tybent18.github.io/Obsidian-Arcade/games/numeria/index.html) · [Game guide](#numeria) · [Game source](games/numeria/)

[Back to gameplay video index](#individual-gameplay-videos-az)

#### Paradox demo

[![Paradox animated gameplay preview](demos/previews/paradox.gif)](https://tybent18.github.io/Obsidian-Arcade/demos/paradox.mp4)

[Watch MP4](https://tybent18.github.io/Obsidian-Arcade/demos/paradox.mp4) · [Repository video](demos/paradox.mp4) · [Play game](https://tybent18.github.io/Obsidian-Arcade/games/paradox/index.html) · [Game guide](#paradox) · [Game source](games/paradox/)

[Back to gameplay video index](#individual-gameplay-videos-az)

#### Spinfinity demo

[![Spinfinity animated gameplay preview](demos/previews/spinfinity.gif)](https://tybent18.github.io/Obsidian-Arcade/demos/spinfinity.mp4)

[Watch MP4](https://tybent18.github.io/Obsidian-Arcade/demos/spinfinity.mp4) · [Repository video](demos/spinfinity.mp4) · [Play game](https://tybent18.github.io/Obsidian-Arcade/games/spinfinity/index.html) · [Game guide](#spinfinity) · [Game source](games/spinfinity/)

[Back to gameplay video index](#individual-gameplay-videos-az)

## Developer demos

All eight MP4s are stored in [`demos/`](demos/). The [showcase gallery](https://tybent18.github.io/Obsidian-Arcade/showcase.html) detects the available media and plays it in the browser. The optimized GIF previews in `demos/previews/` animate directly in the README; GIFs are silent. The original MP4 recordings remain available for full playback.

## Roadmap

- Additional games and content updates.
- Per-game persistence where appropriate and an optional shared score interface. Arcade-local launch milestones are already implemented.
- Accessibility improvements and automated browser-level regression tests.
- Privacy-conscious analytics and commercial-hosting evaluation before any monetization.

## Ownership

Original games and project branding by Ty Bentley. No open-source license has been granted in this repository at this time. Public visibility does not grant permission to redistribute or commercially reuse the code or assets.
