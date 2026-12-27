# Shared arcade service contracts

Games remain independently playable HTML/CSS/JS applications. No runtime packages or backend are required.

## Foundation contracts

- Storage: versioned per-feature keys, schema validation, safe fallback for invalid or blocked storage, explicit migrations and reset restricted to arcade-owned data. Guided tours must never read or write player data.
- Media: asynchronous availability states `available`, `unavailable`, and `unknown`; network errors must not be treated as successful publication. Actual playback errors are handled separately.
- Launch tracking: direct visits count; guided tours do not. Launches are not in-game wins.

## Major upgrade contracts (proposed)

- Input: per-game keyboard/pointer mapping, respecting focused controls.
- Audio: opt-in, volume/mute, suspend on hidden pages, cleanup on teardown.
- Lifecycle: initialize/reset/pause/resume/dispose; no leaked listeners or animation loops.
- Progress: versioned per-title state with explicit save/restore and migration tests.
- Achievements: game-generated progress events distinct from launch milestones.

Implement shared services incrementally without forcing the six games into a single engine.
