# Spinfinity: Workshop Awakening (V0.3)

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
| Function mount | One bonus mechanism/passive; not a mandatory part |

The simulation is an arcade model, not a calibrated model of physical toys. Values are dimensionless game balance variables rather than measured hardware specs. Rotational speed is visualized, stamina models spin energy, and lock integrity models the assembly's resistance to disassembly.

## Archetypes and motifs

Attack, Defense, Stamina, Speed, Balance, Control, Dark. Visual specializations (Animal, Plant, Mythology, Celestial/deity, Mechanical, Elemental, Cosmic, Abstract) are a separate taxonomy; the seven currently illustrated starters represent five of these motifs. Pilots are cosmetic for V0.3 and may be mixed with any chassis. Future skins or motifs should not imply mechanical superiority.

## Abilities

- **Special Function**: one modular passive chosen in the shop: wings (dash efficiency), horns (fast collision damage), thorns (damage return), gyroscope (slow-speed spin efficiency), recoil springs (impulse damping), lock cage (integrity protection).
- **Burst Move**: fully charged, repeatable active ability.
- **Raw Move**: 8 spin cost, 8s cooldown; weaker than Burst.
- **Dark Move**: Dark-class chassis only; once per bout, at or below 38% spin, requires 65 charge and costs 7 spin; stronger but risky.

Reusable families are Ramming, Detonation, Acceleration, Sky Descent, Barrier, Spin Recovery, Vortex. Each family has a distinct physics effect scaled by move tier. Sky Descent pauses the action for aiming, spends its cost only on a valid landing point, and strikes that location rather than tracking the rival. This separates mechanical design from signature moves; later bespoke effects can extend the catalog.

## Stadiums and modes

Nexus Circuit (neutral), Ember Foundry (edge pressure/low friction), Glacier Basin (slippery), Astral Ring (strong central pull). All have the same marked ring-out radius and distinct art. Low outward momentum is deflected by the rim; strong outward velocity (threshold modified by mass, guard and stadium) produces a ring-out. Rival Duel scales CPU attack, stability and movement, with bounded difficulty coefficients to maintain numerical stability. Exhibition enables freely chosen opponents and difficulty. Training uses a passive practice opponent and accelerated ability charging; it earns no currency. No tournament, network multiplayer, real-money shop or paid progression.

## Economy and saves

Start with 300 earned-game credits and all seven chassis, default rings/tips and basic parts. Buy additional parts with credits awarded once per Rival Duel victory. Each chassis has a persistent loadout. Invalid/missing/corrupt saves fall back to validated defaults. `tour=1` disables writes. Save key: `spinfinity-garage-v1`. The game is local-only, so credits are not server-authoritative; no competitive or purchase value should be attached to them.

## Visuals

The seven original alpha WebP top and pilot images, four painted overhead stadiums and six special module illustrations are generated art. Canvas sprites rotate, trail, glow, flash on collisions and render ability waves; seven spirit sprites use move-specific animated motion, shockwaves, shielding and trails. Compact pilot cut-ins leave the arena visible. Match setup, Garage, Parts Shop and Guide are separate screens; the isolated Battle screen freezes customization until the player leaves. The workshop stat and module changes are reflected in combat; full 3D modular geometry and hand-drawn frame-by-frame spirit animation are not yet implemented. The body uses each chassis's top artwork plus small visible add-on silhouettes, rather than individually rendered combinations of every part.
