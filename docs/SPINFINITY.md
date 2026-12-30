# Spinfinity: World Circuit (V0.9.2)

## Desktop controls (V0.9.2)

- WASD and arrows launch or dash, even when battle buttons have keyboard focus.
- Click/tap in the arena to move toward that point; drag to aim and adjust launch power. Dashes still consume spin and have a cooldown.
- The four permanent action slots are Burst (Q), Dark (E), Raw (R), and Special Ability (F). Locked slots explain why they are unavailable.
- Use the return-to-arcade arrow in the battle header to leave at any time.
- Fullscreen expands the battle without resetting it. If native fullscreen is blocked, the game uses a viewport-filling fallback. Escape or the same button exits.

An original spinning-top combat game. Real mechanical toys inform the *functions* of parts, not the appearance, names, branded designs or exact product assemblies. The pilots, chassis, arena designs, names and fantasy move families are original; no Koma story names or characters are used.

## Mechanical research and game abstraction

Official Hasbro documentation describes modern interchangeable blade, ratchet and bit layers, as well as older systems separating a center/fastener, ring, wheel, height component and tip; attack, defense, stamina and balance are the four traditional categories. The contact shape governs collision behavior, height changes where parts meet, and the tip controls movement. See [Hasbro official modern top assembly overview](https://instructions.hasbro.com/en-us/instruction/beyblade-x-x-treme-battlers-pack-3-takara-tomy-tops) and [Hasbro Performance Top System guide](https://www.hasbro.com/common/assets/image/Printables/d83b87d6e2ab4791a7be48878ece4410/FBB2851619B9F36910D5201B397F8C0A/CE0E59CF5056900B10237924391C9AD2.pdf#page=3). No protected appearance or branding is replicated.

| Spinfinity part | Game effect |
|---|---|
| Core/chassis | Base archetype, mass/attack/drain/dash/guard/lock and original visual identity |
| Contact ring | Impact, recoil, stability, contact reach |
| Weight disc | Effective mass, rotational efficiency, trade-offs |
| Height coupler | Height, lock resistance and contact damage |
| Drive tip | Traction, lateral movement, dash output and spin loss |
| Function mount | One equipable active mechanism with a stat bonus; not a mandatory part |

The simulation is an arcade model, not a calibrated model of physical toys. Values are dimensionless game balance variables rather than measured hardware specs. Rotational speed is visualized, stamina models spin energy, and lock integrity models the assembly's resistance to disassembly.

## Archetypes and motifs

Attack, Defense, Stamina, Speed, Balance, Control, Dark. Visual specializations (Animal, Plant, Mythology, Celestial/deity, Mechanical, Elemental, Cosmic, Abstract, Zodiac) are a separate taxonomy; the seven currently illustrated starters represent five of these motifs. Pilots may be mixed with any chassis. Blader Spirit boosts the strongest equipped-build stat regardless of pilot identity. Faceplate motifs do not imply mechanical superiority.

## Abilities

- **Burst Move**: baseline strength (1×), costs 30 charge and 5 stamina, 3s cooldown. Easiest to reach.
- **Dark Move**: intermediate strength (1.75× base ability multiplier), 65 charge and 12 stamina, once per bout at 38% stamina or less. Dark-class only.
- **Raw Move**: strongest (2.8× base ability multiplier), full 100 charge and 20 stamina, 10s cooldown. All classes can use.
- **Special Function**: a manually activated mechanical module chosen in the shop. Available immediately after launch, independent of ability charge; each costs stamina and has its own cooldown. Only the equipped module appears in battle. Equipment stat modifiers remain passive; activated effects are timed.

| Module | Stamina | Cooldown | Action |
|---|---:|---:|---|
| Aero Wings | 4 | 8s | 4s faster and cheaper dashes, lower friction |
| Impact Horns | 5 | 9s | Arm next fast clash for 4s, increasing damage and impulse |
| Reactive Thorns | 4 | 9s | Reflect 40% of incoming contact damage for 4s |
| Gyro Stabilizer | 3 | 11s | 6s lower drain and better braking |
| Recoil Springs | 4 | 8s | 3s recoil resistance and braking |
| Lock Cage | 5 | 10s | 5s reduced lock loss |


Reusable families are Ramming, Detonation, Acceleration, Sky Descent, Barrier, Spin Recovery, Vortex. Each family has a distinct physics effect scaled by move tier. Sky Descent pauses the action for aiming, spends its cost only on a valid landing point, and strikes that location rather than tracking the rival. This separates mechanical design from signature moves; later bespoke effects can extend the catalog.

## Stadiums and modes

Nexus Circuit (neutral), Ember Foundry (edge pressure/low friction), Glacier Basin (slippery), Astral Ring (strong central pull). All have the same marked ring-out radius and distinct art. Low outward momentum is deflected by the rim; strong outward velocity (base threshold raised from 76 to 90, modified by mass, guard, Recoil Springs and stadium) produces a ring-out. Rival Duel scales CPU attack, stability and movement, with bounded difficulty coefficients to maintain numerical stability. Exhibition enables freely chosen opponents and difficulty. Training uses a passive practice opponent and accelerated ability charging; it earns no currency. No tournament, network multiplayer, real-money shop or paid progression.

## Economy and saves

Start with 300 earned-game credits and all seven chassis, default rings/tips and basic parts. Buy additional parts with credits awarded once per Rival Duel victory. Each chassis has a persistent loadout. Invalid/missing/corrupt saves fall back to validated defaults. `tour=1` disables writes. Save key: `spinfinity-garage-v1`. The game is local-only, so credits are not server-authoritative; no competitive or purchase value should be attached to them.

## Visuals

The seven original alpha WebP top and pilot images, four painted overhead stadiums and six special module illustrations are generated art. Canvas sprites rotate, trail, glow, flash on collisions and render ability waves; seven spirit sprites use move-specific animated motion, shockwaves, shielding and trails. Compact pilot cut-ins leave the arena visible. Match setup, Garage, Parts Shop and Guide are separate screens; the isolated Battle screen freezes customization until the player leaves. The workshop stat and module changes are reflected in combat; full 3D modular geometry and hand-drawn frame-by-frame spirit animation are not yet implemented. The body uses each chassis's top artwork plus small visible add-on silhouettes, rather than individually rendered combinations of every part.

## Arena HUD and rival intelligence (V0.5)

The battle view uses opposing rails: player controls and charge on the left, read-only rival ability states and charge on the right. Cards retain the pilot, stamina and lock meters. Both builds show six live stats, with colored directional indicators for temporary changes relative to their starting values; match setup previews the exact selected and difficulty-scaled loadouts. On portrait phones the cards sit above the arena while the abilities remain beside it; short landscape views compress the side cards and controls.

Rivals in Duel and Exhibition accumulate their own charge and use the same stamina, move-tier and Dark eligibility rules as the player. Advanced rivals have a class-appropriate function mount; training rivals remain passive. Detonation reduces attack by 18%, Vortex reduces dash speed by 25%, and a landed Sky Descent temporarily increases incoming damage by 20%. Timers scale with tier and restore the original stats when expired. Temporary barriers, empowered strikes and equipped active functions also affect effective stats. These are initial playtest balance values, not permanent part changes.


## Spirit and workshop progression (V0.6)

- Blader Spirit is independent of ability charge. Both active competitors gain spirit through combat and time; full meter automatically awakens the strongest normalized starting stat for eight seconds (25% boost, or 25% less drain/incoming damage). Training rivals remain passive. The meter empties after the duration and can charge again. Ties use the stable attribute order. The garage previews the focus.
- Start with three shared tuning points; each Rival Duel victory grants two more. Allocation is saved per chassis, limited to ten per attribute, refunded freely, and never awarded in training/exhibition. Existing saves retain progress and their budget is derived from wins. Points change the actual physics attributes, not a cosmetic rating.
- Spin Recovery exchanges shared move charge for a temporary hit-recovery stance at zero stamina cost. Burst/Dark/Raw return 35/50/70% of attack damage respectively for 6/9/12 seconds, up to 14 stamina per hit, no recovery from natural drain, movement costs or missed attacks. It cannot stack; Dark eligibility still applies.
- Six shop tabs: faceplate, contact ring, weight disc, height coupler, drive tip, special function. The cards show intrinsic specifications and actual delta from equipped parts, including trade-offs and chassis caps. Faceplates are collectible cosmetic emblems (nine themes, including all 12 zodiac signs); ownership, selection and stat tuning persist. Expert opponents equip archetype-specific hardware.
- Compact mobile HUD positions movement/launch controls ahead of the arena, while abilities remain on either side.



## Fusion identity and Dark Frontier (V0.7)

- The fusion wheel establishes the prefix, combat archetype, base stats and spin direction. The interchangeable faceplate establishes the main name and motif: Dark + Gemini = Dark Gemini; Azure + Gemini = Azure Gemini. Native faceplates retain the original starter identity. Seven wheels are included and can be swapped in the garage or the new seventh shop tab. Purchased faceplates travel with the selected wheel; other parts and tuning remain saved per wheel.
- Dark wheels rotate counterclockwise, while other wheels rotate clockwise, irrespective of combat side. Only Dark wheels have the Dark Move slot. Dark Move retains its own charge and stamina costs and once-per-bout limit.
- Dark replaces normal Spirit with a chargeable, manually activated Dark meter. Normal Dark absorption restores 12% of incoming attack damage (up to 5 stamina per hit) and temporarily boosts attack up to 15%. An eight-second Dark Awakening adds 25% attack and increases absorption to 30% (up to 8 stamina per hit). Combined absorption and Spin Recovery cannot recover more than 80% of the incoming damage. Natural stamina drain is not recoverable. Dark rivals use the same mechanics and can activate their meter; the training rival remains passive. The arena gains a sinister violet atmosphere during either fighter's awakening. Normal wheels keep automatic Spirit.
- Journey is a dedicated, visible progression route. V0.9 expands the original four regions to 24 across five circuits (5, 6, 7, 8, and 9 battles per area). The first 20 battles are unchanged. After 166 victories a new expedition begins; existing absolute stage numbers are retained and mapped to the new route. Gates unlock optional single-reward trials. Current and cleared tiles are selectable; later tiles remain locked. The Duel stadium follows the route. Exhibition and Training remain freely configurable, with no route or economy progression. Existing saves retain stage and inventory. Preview queries only apply to write-disabled tour mode.
- These initial balance values and variable region lengths are playtest defaults. No story, tournament or online competitive mode has been added.


## Continuous Journey and replay (V0.8)

- After a Journey victory, Next match prepares the immediate next unlocked battle in the same battle view. Launch when ready; the current build and pilot are preserved, and the stadium changes automatically at a region boundary. Exit to Journey returns to the map. Defeat retries the same selected battle.
- All cleared battles, including gatekeepers, can be replayed with current equipment at their original stage difficulty, rival and stadium. Browse any unlocked expedition using the numbered expedition control, previous/next arrows, or Current expedition. A replay never rolls back saved stage or grants duplicate victory credits, wins or tuning points. Winning a replay offers the next sequential battle, including the frontier once reached. Training and Exhibition remain unchanged.
- Fixed the compact portrait special-function rail overflow discovered by V0.7 browser CI.

### V0.8.1: short-landscape controls

The V0.8 full browser run passed all Journey and replay tests, but three browser profiles exposed a special-function button overflow at 844×390. Short landscape viewports now use compact two-column move rails, keeping all four actions and both fighter cards visible. Portrait and standard desktop layouts are unchanged. The browser viewport regression checks seven sizes, including 568×320, 667×375 and 915×412, and reports any overflowing control's actual bounds.

### V0.8.2: independent landscape stacks

The expanded V0.8.1 test found that 568×320 still overflowed. On short landscape screens, each fighter card, stats and ability rail now stack independently beside the arena instead of sharing grid row heights with the arena. The 360px-and-shorter height breakpoint also reserves room for launch/reset and direction controls. Portrait and standard desktop retain their original grid. The seven-size browser assertion remains strict.


### V0.9: World Circuit & Practice Gyms

- 20 new original themed regions, 24 arenas total, 166 battles per expedition. Chapters announce entry, areas have distinct traction, center pull, and rim characteristics; the final 80+ stage range ramps difficulty further. The original four painted backgrounds are reused with new procedural visual accents and palettes, not 20 newly painted illustrations.
- Every cleared region offers an optional bonus trial. Rewards range from 45–105 credits and 1–3 tuning points; replay is free but cannot duplicate rewards.
- Seven practice gyms (Attack, Mass, Endurance, Speed, Defense, Lock, Spirit/Dark), ten sequential drills apiece. These use seven original skill-game mechanics with progressively changing targets, timing, hazards, and goals. Complete each drill once per owned faceplate for a permanent bonus applied after the regular tuning cap: max +0.15 attack, +0.15 mass, −0.25 spin/s, +20 speed, −0.12 incoming damage multiplier, +0.12 lock, and +30% Spirit/Dark meter gain. Original wheel emblems have separate mastery; purchased faceplates carry mastery across wheels. No reward on failure or replay.
- Sky Descent enters a paused aiming mode. Tap/drag or move with the arrow controls, then explicitly confirm. Cancel without spending charge or spin. The selected point, not the stadium center, determines the landing.
- Saved profiles retain their inventory, earned tuning points and absolute progression; old expeditions are not remapped to their prior 20-stage layouts. Normal free sparring remains available.


### Continuous task progression
Completed battles now display Next battle / Retry / Continue practice and an explicit Exit on the results card. Practice gyms offer Next drill directly on a successful result, advance to the next unfinished gym after drill ten, and offer Replay or Exit to gyms. A failed drill offers Retry or Exit without unlocking another drill. Cleared bonus trials can continue to the current Journey battle or return to the route map; mastery and credits are still awarded only once.
