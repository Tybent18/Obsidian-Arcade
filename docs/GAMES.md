# Game guides

### Chainbound

**Elemental puzzle RPG · V0.3 — Elemental Awakening**

Battle twelve original beasts and regional guardians across six illustrated realms, with 72 combat stages, Infinite Tower, Daily Chain and Puzzle Laboratory. The existing recorded demo depicts the V0.1 prototype.

**How to play:** Drag adjacent matching tiles, including diagonals; or use tap mode and Cast Chain. Choose a hero before playing. The battle dock stays visible on mobile and sits beside the board on larger screens. After victory or defeat, viewport-anchored result controls let you continue or retry without scrolling or waiting for visual effects. All encounters require defeating the enemy. Optional side missions award one tactical bonus, never a free victory. Shields, heals, charged ultimates, guard turns and telegraphed heavy/siphon attacks reward strategic play. Enemy and hero stats grow with the floor, and later boards reduce automatic clusters while preserving an opening attack and defensive move.

**Engineering focus:** Versioned seeded generation, deterministic refill, scalable combat and mission rules, 27 original WebP visual assets, event-driven combat effects, accessible controls and responsive layout. V2 campaign progress uses a new local save without deleting the V1 record; older shared seeds use the new version of the rules. A deterministic strategy test cleared all 72 floors with all three heroes; real-player playtesting is still needed to tune difficulty.

[Play](https://tybent18.github.io/Obsidian-Arcade/games/chainbound/index.html) · [Details](https://tybent18.github.io/Obsidian-Arcade/?game=chainbound) · [HTML](../games/chainbound/index.html) · [CSS](../games/chainbound/style.css) · [JavaScript](../games/chainbound/script.js) · [Original SoloLearn project](https://sololearn.com/compiler-playground/WYKF2q0cPd9c/) · [Back to game index](../README.md#game-index)

### Evolutia

**Creature life simulation · V0.6.1 — Living Expanse**

Raise an original companion through its experiences and explore a persistent, non-combat fantasy ecosystem. Eight interactive habitats contain autonomous wildlife, living resources and environmental conditions. The existing recorded demo depicts the V0.1 prototype.

**How to play:** Use World for a full-viewport following camera; tap/click the field, use the touch joystick or move using arrow keys/WASD. The exploration HUD stays minimal: menu and map controls fade when idle, region names appear briefly on entry, and all creature needs, resources, weather and ecology appear inside the game menu. Open Menu (M/Esc) to pause, view the connected atlas, choose a waypoint, switch to other game sections or fit the entire map. Each region is 2.65 times wider and taller than before (approximately 7× the explorable area), with paths, collision-aware waypoints, distinct ground textures, themed scenery and three named scenic landmarks. Walk along the trails across a shared unlocked border; neighboring terrain is preloaded and visible before crossing, and the follow camera retains its position across the border. Locked entrances retain lock markers and adaptation requirements. Discover all 24 scenic landmarks automatically by walking near them for one-time knowledge rewards; scenic bridges and vistas no longer show an empty interaction panel. The Field Guide tab and World Menu → Field guide provide movement instructions, live friendship/roster progress, evolution and breeding steps, recommended next actions, and an unlock tracker. Location checkpoints persist in local saves. Unlocked routes stay open when switching creatures. The existing Explore activity selector remains available as a quick-travel alternative. Choose a resident or resource to walk toward it; interactions unlock within reach. Gather food or fallen material, clean water, restore vegetation, study wildlife, share food, and build friendships. Each field action advances one time phase, most cost stamina and nourishment, and daily resource interactions refresh at dawn. Field encounters and gathering/restoration also earn adaptive imprints; observing wildlife or a rare species studies the habitat. Poor ecology raises challenge costs and can temporarily prevent foraging. Waiting advances time without needing to leave the habitat. Wildlife operates independently of the companion: individuals have energy, personality, behavioral states and social links; compatible residents can form families in flourishing habitats. Four rare species appear only in specific habitat, health, weather or time conditions. Study them to add them to the Journal.

**Progression:** Existing choice, route, memory and timing challenges remain in Explore; 8/24 earned imprints trigger metamorphosis. Seven adaptations unlock new areas, and balanced mature pairs may become hybrids. Care for your companion at the Sanctuary, build a shelter and decorate six garden positions with six purchasable furnishings. Active furnishings offer specific care or ecological benefits; invite friends as sanctuary visitors once shelter is built. A mature companion that studied three habitats can begin a generation, preserving the persistent ecosystem, friendships, sanctuary, species catalogue and family tree. The inherited adaptation bonus remains separate from earned imprints.

**Local facilities:** Every habitat contains a Wildwood Kitchen (seven recipes using eight ingredients from food patches and foraging), Companion Lodge (up to 40 creatures including reserved egg space, switch active creatures and welcome bonded wildlife at 4 trust (greet and share food with the same resident; each action refreshes at dawn)), Hatchery (up to six incubating eggs), and Breeding Grove (pair two unrelated mature companions for three food; incubation takes eight game-time phases). Prepared meals have different nourishment, stamina, vitality and mood benefits. Each companion retains growth and needs, while world resources and unlocks are shared. Welcomed companions start with eight earned imprints in their species affinity; wild residents remain part of the ecosystem. The older lineage action still exists and archives the previous adult as a playable companion.

**Engineering focus:** Pure seeded activity and ecological transition rules, capped wildlife populations, persistent social relationships, deterministic families, ecological resource effects, four condition-dependent rare species, 81 original WebP artworks (including 12 roaming creature sprites, nine field maps and nine prop sprites), touch/keyboard controls, responsive encounter views, native fullscreen where supported, one directly controlled creature at a time, and backward-compatible local saves with tour isolation. Time and resources advance on meaningful gameplay actions rather than idle time. The world is a continuous 2.5D plane of eight themed regions with newly painted tileable ground and scenery layers, soft biome transitions, and connected trails; it is not a full 3D terrain mesh or frame-by-frame skeletal animation. The creatures use the original painted sprites with gait-specific squash, stretch, tilt and bounce; mature and hybrid roaming sprites reuse their dominant adaptation sprite at larger scale while portraits retain the distinct form artwork. Genetics and ecology are stylized fantasy rather than a biologically accurate simulation.

[Play](https://tybent18.github.io/Obsidian-Arcade/games/evolutia/index.html) · [Details](https://tybent18.github.io/Obsidian-Arcade/?game=evolutia) · [HTML](../games/evolutia/index.html) · [CSS](../games/evolutia/style.css) · [JavaScript](../games/evolutia/script.js) · [Original SoloLearn project](https://sololearn.com/compiler-playground/Wsooo2d97mX5/) · [Back to game index](../README.md#game-index)

### Hive Protocol

**Autonomous colony strategy · Living Civilizations V0.5**

Guide a self-organizing insect society without issuing individual movement commands. Ants carry more, bees move rapidly and restore food, termites build efficiently, and wasps specialize in combat. Each species has a temporary biological ability.

**How to play:** The battlefield fills the gameplay viewport. Open the translucent Menu to choose a species, biome, scenario and difficulty, then establish a new colony. The menu pauses the simulation without altering your manual pause state. Resources, time, directive, layer and camera controls stay accessible; Fit keeps the complete map visible, Fill crops to enlarge the map without distorting the artwork, and drag pans the zoomed view. The Evolutia-inspired camera uses a stable 960 × 720 world surface, CSS translation and scaling, and floating translucent HUD controls. Fill is the default; native device fullscreen is optional in the menu and does not change framing. Embedded previews are immersive within their frame from launch. The rendering loop stops when paused or the menu is open, and active drawing targets 30 FPS. Watch both the surface and underground layers, connected by tunnels. Workers gather food, resin and minerals; scouts reveal sites; soldiers defend and raid; builders repair nests; medics heal. Directives change role-birth priorities and autonomous behavior. Expand near discovered deposits, spend resources on five technologies and evolve through three colony tiers. Colored territory displays the influence of living nests.

**Illustrated world:** 24 original fantasy creature sprites, eight painted habitat layers, 16 illustrated structures, resources and environmental props, with species-specific nests and tier-dependent underground chambers. Zoom, drag and tap to inspect; no individual orders. Chamber and corridor artwork represents existing progress and exploration, not separately managed buildings or new movement restrictions. The earlier demo is retained until it can be rerecorded.

**Objectives:** Classic duel (360 food, defeat the rival queen or lead in food after 120 seconds); Survival (keep your queen alive for 150 seconds); Civilization (four nests, three technologies, Tier III); Conquest (eliminate two rival queens); Ecosystem (22 discovered sites, 120 food and an underground nest); untimed Sandbox; and a five-mission Campaign.

**Engineering focus:** Multi-agent behavior, cross-layer routing, shared resource discovery, exponential pheromone decay, territorial influence, adaptive opponent policy and distinct species modifiers.

[Play](https://tybent18.github.io/Obsidian-Arcade/games/hive-protocol/index.html) · [Details](https://tybent18.github.io/Obsidian-Arcade/?game=hive-protocol) · [HTML](../games/hive-protocol/index.html) · [CSS](../games/hive-protocol/style.css) · [JavaScript](../games/hive-protocol/script.js) · [Original SoloLearn project](https://sololearn.com/compiler-playground/WX9dTJZldV6s/) · [Back to game index](../README.md#game-index)

### Numeria

**Mathematical combat RPG · Arithmancer’s Trials V0.2**

Construct equations and exploit numerical properties to cast strategic spells over three chapters and 18 campaign stages. The Endless mode keeps escalating; Practice is a safe ten-resonance challenge without retaliation. Three difficulty settings change combat pressure.

**How to play:** Choose two separate number runes, an operator and a spell. Use positive integer results up to 256, exact division and exponents 1–3. Match the attainable resonance target, earn streak rewards, read enemy intent, exploit mathematical weaknesses, and charge Infinity Break. Hints display a valid equation. Refresh runes three times per stage. Five uses of an operator unlock its mastery bonus, and each battle victory offers a permanent run blessing before the next stage.

**Engineering focus:** Integer arithmetic validation, primality/divisibility, attainable-target enumeration, combat intent, weakness rules, progression, and local best score.

[Play](https://tybent18.github.io/Obsidian-Arcade/games/numeria/index.html) · [Details](https://tybent18.github.io/Obsidian-Arcade/?game=numeria) · [HTML](../games/numeria/index.html) · [CSS](../games/numeria/style.css) · [JavaScript](../games/numeria/script.js) · [Original SoloLearn project](https://sololearn.com/compiler-playground/WfVL4ty67jrj/) · [Back to game index](../README.md#game-index)

### Paradox

**Gravity puzzle · Fractured Dimensions V0.2**

Shift gravity, collect shards, traverse portals and escape 21 campaign realities. Anchors stop a slide; one-way membranes only admit their marked direction; inverse gates open when regular gates close. Every fixed level is verified by the solver.

**How to play:** Swipe or use arrow keys/buttons. Z rewinds, R resets; Hint suggests an optimal next shift. Campaign medals are gold for an optimal clear without hints or rewinds, silver for a near-optimal clear without hints and at most one rewind, and bronze otherwise. Daily challenges use the UTC date as a seed; Seeded mode supports custom reproducible layouts. Recorded medals persist locally and can be cleared through arcade storage reset.

**Engineering focus:** Deterministic state transitions, breadth-first search, bitmask collectibles, snapshot rewind, cycle detection, bounded seeded puzzle generation and validated local medal records.

[Play](https://tybent18.github.io/Obsidian-Arcade/games/paradox/index.html) · [Details](https://tybent18.github.io/Obsidian-Arcade/?game=paradox) · [HTML](../games/paradox/index.html) · [CSS](../games/paradox/style.css) · [JavaScript](../games/paradox/script.js) · [Original SoloLearn project](https://sololearn.com/compiler-playground/WEQoyMiKj12B/) · [Back to game index](../README.md#game-index)

### Spinfinity

**Spinning-top battle simulator · V0.9 — World Circuit**

Seven original chassis and pilots, 24 themed stadiums (four original painted backgrounds), Rival Duel, Exhibition, Training and seven Practice Gyms. Build a top with a collectible faceplate, contact ring, weight disc, height coupler, drive tip and optional function mount. Five physical components including the chassis are separate from fantasy move families. Earn workshop credits and stat points by winning Rival Duels; all starters are free, and no purchases use real money.

**How to play:** Swipe, use arrow keys, or tap the directional buttons to launch and dash. Spin determines endurance; lock integrity determines burst resistance. Win by spin finish, burst finish, ring out, or leading at the time limit. Burst Moves are the easiest and weakest; Dark Moves are stronger and restricted to Dark-class tops once per bout; Raw Moves cost full charge and are strongest. All three ordinarily cost stamina; Spin Recovery instead spends charge to return part of incoming damage for a limited time. Tap, drag or use arrows to aim Sky Descent inside the stadium, then confirm; strong outward momentum produces ring-outs. Equipped function modules unlock immediate, stamina-funded active actions with separate cooldowns. Training is a passive sparring mode with accelerated charge and no credit or point rewards. Non-Dark Blader Spirit awakens the strongest stat automatically for eight seconds. Dark wheels reverse spin direction, absorb incoming attacks and activate a separate Dark meter with a sinister arena effect. The fusion wheel sets the name prefix and archetype; the faceplate sets the main name. Seven shop tabs offer component customization. Journey advances one tile per Rival Duel win, with a gatekeeper every five to nine battles and 24 regions across five circuits (166 battles per expedition). Gatekeepers unlock optional bonus trials for credits and tuning points. Ten skill drills in each of seven gyms give permanent once-per-faceplate stat mastery beyond tuning caps. After victory, continue directly to the next battle or return to Journey; cleared battles from any expedition can be replayed without duplicate rewards.

**Engineering focus:** fixed-step collision impulses, modular stat composition, arena-specific traction and pull, original WebP combat sprites, animated spirit attacks, paired live-stat HUD, real rival abilities, separate battle and workshop screens, local save validation and an earned-credit shop. The existing video demo depicts the earlier V0.1 prototype. See [Spinfinity design notes](SPINFINITY.md) for the mechanical research and implementation decisions.

[Play](https://tybent18.github.io/Obsidian-Arcade/games/spinfinity/index.html) · [Details](https://tybent18.github.io/Obsidian-Arcade/?game=spinfinity) · [HTML](../games/spinfinity/index.html) · [CSS](../games/spinfinity/style.css) · [JavaScript](../games/spinfinity/script.js) · [Original SoloLearn project](https://sololearn.com/compiler-playground/Wsk4FGwXqThV/) · [Back to game index](../README.md#game-index)




