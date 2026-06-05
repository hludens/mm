# AGENTS.md — Island War (mm)

## Commands

| Action | Command |
|--------|---------|
| Dev server (port 8080) | `npm run dev` |
| Production build | `npm run build` |
| Type-check only | `npm run type-check` |

**Tests don't run.** Test files (`tests/`) use Jest syntax but Jest is not in `devDependencies`. There is no `npm test`, no CI, no linter, no formatter config.

## Architecture

- **Entry**: `src/index.ts` bootstraps PIXI.Application → `new Game(app)` → `game.start()`
- **Split-screen**: player zone (x=0) / enemy zone (x=400). Two `GameMap` instances, each owns `MapTile[]`.
- **Frame update order**: maps → `ProjectileManager.update()` → particleSystem → UI → income → win/loss
- **ProjectileManager** (`src/managers/`): each `GameMap` owns one. Manages missiles, PRO missiles, and helicopters.
- **Inheritance**: `PROMissile extends Missile` — both share movement/physics code; split into separate files.
- **Game balance**: `src/config/GameBalance.ts` — all tuning numbers live here (economy, physics, AI).
- **Enums** (TileType, BuildingType, TileState, BuildingConfig): `src/config/Constants.ts` (moved from `utils/`).
- **AI states**: `src/core/EnemyAI.ts` — 10 states (WAIT, BUILD, DEFEND, ATTACK, ...).
- **Mission format**: JSON in `src/assets/missions/missions.json`.
- **Building sprite atlas**: `buildings_sheet64.png` + `buildings_sheet64.json` (64px, 12 building types × 7 frames each). Frames named `{atlasName}_{00-06}`. Old `buildings_sheet` still in repo but unused.
- **Building sprite anchor**: `(0.5, 1.0)` — bottom-center aligns with tile center.

## Building lifecycle & reload

- **Missile launchers** (`fireMissile()`): after launch → `startReload()` → RELOAD state → auto-completes after timer.
- **PRO** (`firePROMissile()`): already had `startReload()`. Speed bonus: `0.5 + mapReloadSpeed`.
- **VPP (helipad)**:
  - Built → discharged (RELOAD + `reloadPaused=true`, no helicopter).
  - `[Build helicopter X$]` button (paid) → `startBuildHelicopter()` → `reloadPaused=false`, RELOAD timer starts → READY.
  - Launch → `setDischarged()` → back to RELOAD + paused.
- **canFire()**: LANCHER/MIS_UB + READY.
- **canLanchHelicopter()**: VPP + READY.
- **canBuildHelicopter()**: VPP + RELOAD + `reloadPaused`.
- **canUpgrade()**: buildingType < 4, !isAdvanced, READY.

## UI — Monitor panel

Bottom panel (100, 450, 600×90) shows selected building info + clickable action buttons:
- `upgradeBtn` → `onUpgradeBuilding(tile)` → pays `getUpgradeCost()`, calls `building.upgrade()`
- `buildHeliBtn` → `onBuildHelicopter(tile)` → pays `HELICOPTER_STATS.COST`, calls `building.startBuildHelicopter()`
- `relocateBtn` → `onRelocateBuilding(tile)` → finds random free DEEP_SEA within radius 5, calls `building.startRelocate()`

## Submarine relocation (MIS_UB / BASE_UB)

- `canRelocate()`: MIS_UB/BASE_UB + READY + no pending relocation.
- `startRelocate(targetX, targetY)`: stores target, enters BUILD state (progress bar).
- `completeBuild()`: emits `BUILDING_RELOCATED` event. `GameMap.handleRelocation()` removes from old tile (no DESTROYED event), places on new tile preserving `live`/`maxLive`/`isAdvanced`. Counters unchanged.
- Sea tiles (`DEEP_SEA`, `SHELF`) after destruction reset to terrain state (not `DESTROY`), so new subs/platforms can be built.

## lockedBuildings (mission config)

- `StartingResources.lockedBuildings?: number[]` — blocks building types.
- Player: filtered in `GameUI.setLockedBuildings()`, buttons show lock overlay.
- AI: `EnemyAI.selectBuildingToBuild()` skips locked types in priority checks + options array.
- AI setup (`Game.setupAIBasesAndBuildings()`): `buildPriority` filtered by `enemyStartingResources.lockedBuildings`.

## Key quirks

- **Sprite assets** are at `src/assets/sprites/`. Webpack copies them to `dist/assets/` via `CopyWebpackPlugin`. `noErrorOnMissing: true` — missing assets won't fail the build. New atlas files must be placed in `src/assets/sprites/buildings/` (copy from sibling `assets/` dir if needed).
- **SoundManager is a stub** — no-op placeholder.
- **Texture loading** is async via `TextureManager` singleton before game can tick.
- **PixiJS v6** (not v7/v8), TypeScript 4.9, Webpack 5, `commonjs` modules.
- **Tests mock PIXI textures manually** — each test file creates a `mockTextures` record. No texture loading in unit tests.
- **`src/config/`** contains both `Constants.ts` (enums, BUILDING_CONFIGS, ISO_CONFIG, SCREEN_CONFIG) and `GameBalance.ts` (tuning numbers). Don't add duplicates.
- **No interfaces/ folder** — removed as dead code. Types are inlined or use entity classes directly.
- **EnemyAI imports** `BuildingType/TileState` from `config/Constants`, NOT from `entities/Building`.

## Existing docs

- `AGENT.md` — legacy file with exhaustive game design reference (building types, AI states, formulas). Useful lookup for game constants but largely redundant with source. Prioritize `AGENTS.md` if they conflict.
- `REFACTORING.md` — aspirational plan; not yet fully implemented.
- `ASSETS.md` — inventory of desired sprites/audio; most don't exist yet.
