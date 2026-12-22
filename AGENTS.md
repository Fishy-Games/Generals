# Generals: rules for everyone, people and AI

Read this whole file before changing anything. If a request conflicts with a rule here, say so and ask before going ahead.

## The game

A browser RTS. One map, two factions (USA and Russia), 1v1 multiplayer, up to **100 units per team**. The mouse wheel zooms in one continuous move from the command view into a unit's first-person view, so every unit must hold up at both distances.

**Current stage: units one at a time.** Each unit is finished to full quality on its own in the viewer. Gameplay, bases and networking come later, when the units are brought together. Don't start on those unless the project owner asks.

**Platform intention (owner decision, 2026-12-23): keep building units in the browser for now, migrate to standalone later.** Godot is the tested migration candidate (see `godot/` and [DESIGN.md](DESIGN.md) for the evidence and reasoning). Until the owner decides otherwise, the browser viewer is the asset lab and quality gate — but every asset must stay portable, so migration is an export, not a rewrite. The rules that keep it that way are under "Platform and portability" below; they are not optional.

## The quality bar

`assets/usa/m1a2-abrams` is the approved standard. A new unit must look like it belongs in the same photograph.

- **Realistic, not stylised.** Real proportions, worn paint, dust, bolts, stowage. No cartoon shapes, neon, glowing outlines or clean plastic surfaces.
- **Recognisable at a glance** from the command view by silhouette alone.
- **Convincing in first person**, with real hardware in the foreground of the view.
- **Bevelled edges.** Real metal has no razor edges, and the bevels catch the low sun.
- **Detail where the eye goes:** weapons, optics, hatches, running gear, stowed kit. Leave some large plates calm.

## Every unit has its own rulebook

Each unit folder holds a `RULES.md` that says how the unit behaves: controls, squad, movement, weapons, death, and what makes it different. This file holds what is the same for everyone.

- **Read both** before working on a unit. Where they differ, the unit's `RULES.md` wins on behaviour. This file wins on quality, files and hard rules.
- Write behaviour in plain words and numbers, not browser code, so it can be built in any engine.
- List only differences and unit-specific values. Don't copy shared rules into it.
- Mark each value **Decided** (the project owner said so) or **Proposed** (a starting point to test). Never turn a proposal into a decision yourself.
- Start from `assets/usa/army-ranger/RULES.md` for soldiers and `assets/usa/m1a2-abrams/RULES.md` for vehicles.

## Shared behaviour

These are decided and apply to every unit unless its `RULES.md` says otherwise.

**Taking control**
1. The player selects the unit in the command view.
2. Scrolling in moves the camera down in one continuous move, into first person. The player now controls that unit directly.
3. Scrolling out returns to the command view.
4. An unselected unit can't be entered by scrolling.

**Losing the unit you control**
1. The camera returns to the command view by itself.
2. Control never jumps straight into another unit. The player must select a unit again and scroll in.

**Squads:** one member is the squad leader, and the player always controls the leader. If the leader dies, the next member in order becomes leader, but only once the camera is back in the command view.

**Direct control keys**

| Input | Soldiers | Vehicles and aircraft |
|---|---|---|
| Mouse | Look and aim | Set in the unit's `RULES.md` |
| W A S D | Walk | Set in the unit's `RULES.md` |
| Left click | Shoot | Fire |
| Right click | Aim down sights | Set in the unit's `RULES.md` |
| Space | Jump | Not used unless stated |
| C | Crouch | Not used unless stated |
| Z | Prone | Not used unless stated |

Don't give one of these keys a different meaning on one unit without asking the project owner.

## Distance versions

The triangle budgets further down are for the closest view only. Working targets for the lighter versions, all proposed:

| Seen from | Tank | Soldier |
|---|---|---|
| First person and close | up to 200,000 | up to 40,000 |
| Middle distance | 20,000 to 40,000 | 5,000 |
| Command view | 3,000 to 6,000 | 800 |

## Folders

| Path | Holds |
|---|---|
| `assets/<faction>/<unit-id>/unit.js` | One unit: its `meta` and `build()` |
| `assets/<faction>/<unit-id>/RULES.md` | How that unit behaves |
| `assets/<faction>/<unit-id>/*.jpg` | The five standard renders of that unit |
| `assets/index.js` | The list of units, one line each |
| `core/builder.js` | Mesh builder: bevelled solids, turned parts, tubes, bags |
| `core/sculpt.js` | Organic shapes: bodies, clothing folds, gloves, boots, webbing straps |
| `core/soldier.js` | Skeleton and movements shared by every soldier |
| `core/parts.js` | Shared colours, camouflage, bolts, markings |
| `core/world.js` | Light, sky, sea, terrain, plants, vehicle paint and soldier materials |
| `core/viewer.js` | Camera, zoom, input, post-processing |
| `tools/` | Checker, screenshot renderer and glTF exporter (`npm run export`) |
| `godot/` | Godot pivot test: exported units, paint shader, 200-unit stress scene (see `godot/README.md`) |
| `DESIGN.md` | Design intention and decision record: platform, scale, performance architecture, known issues. Read before proposing platform or gameplay changes |

Faction is `usa` or `russia`. Unit ids are lower case with hyphens, such as `t-90m` or `ah-64-apache`.

## Soldiers

`assets/usa/army-ranger` is the standard for people.

- Use `infantryMat(meta)`. Pick surfaces from `CLOTH` and `camo(n)` in `core/parts.js`; give each pouch a different `n` so the pattern breaks at the seams.
- Sculpt bodies, sleeves, gloves and boots with `core/sculpt.js`. Build hard kit with `core/builder.js`.
- Shape the hands round the weapon. No mitten hands, no gaps between fingers and grip.
- A new faction needs its camouflage colours added to `CAMO` first, as a `core/` change.
- `build()` returns `{ root, head, weapon, eye, muzzle, sight, magazine, clips }`. `head` is hidden in first person, and `sight` is where the camera goes when aiming down sights.
- **Every soldier uses the skeleton and movements in `core/soldier.js`.** The unit only lists its joint positions in `JOINTS` and tags each part (`uniform`, `boots`, `hands`, `kit` and so on) so it follows the right bones. Never write a movement for one unit only.
- Movements are baked into ordinary bone keyframes, so any engine can play them. They stay on the spot: the game moves the soldier at the speed listed in `CLIPS`, or the feet will slide.
- Bones use standard humanoid names (`Hips`, `Spine`, `Chest`, `Neck`, `Head`, then `Left` or `Right` with `Shoulder`, `UpperArm`, `LowerArm`, `Hand`, `UpperLeg`, `LowerLeg`, `Foot`).
- Soldiers are true to scale and appear as a squad, normally five. Set `meta.squad`. All members share one set of meshes, and the player zooms into the leader. Soldiers add two standard renders: `squad.jpg`, and `movements.jpg` with a frame from each movement.
- `meta.view` is `{ close, look, soft }`: nearest camera distance, height the camera looks at, and softness of the ground shade.

## Hard rules

1. **Everything is built in code.** No downloaded models, textures, photos or sounds.
2. **Original work only.** Never copy models, names, logos, art, sounds or interface from Command & Conquer or any other game. Real vehicles are fine; build them from public reference.
3. **1 unit = 1 metre.** +x is forward, +y is up, +z is the unit's right. Ground vehicles sit on y = 0 and are centred on the origin.
4. **Real dimensions.** Record published sizes and at least two sources in `meta`. Vehicle width and length must be within 3%.
5. **Colours come from `core/parts.js`.** USA is desert tan, Russia is olive green. Never define a colour inside a unit.
6. **Vehicles use `vehicleMat(meta)`**, which adds the shared dust, streaks, chips and edge wear. **Soldiers use `infantryMat(meta)`.** Don't write a separate paint shader for one unit.
7. **Don't change light, sky, camera, exposure or colour grading to flatter a unit.** Fix the unit.
8. **A unit change stays in that unit's folder**, plus its line in `assets/index.js`. Changes to `core/` affect every unit, so they go in a separate pull request with new renders of all units.
9. **No unseeded `Math.random` in a unit, or in any core helper a unit calls.** The same code must build the same unit for both players, and export identically every time. (Known breach: decal wear in `core/parts.js` — the exporter seeds it, the viewer doesn't yet. Fixing it is welcome; adding more is not.)
10. **three.js stays at 0.187.0** in both `index.html` and `package.json`. No other runtime libraries and no build step.
11. **Moving parts are separate groups with the pivot in the real place:** turret on its ring, gun on its trunnion, rotors on the mast. New tracked or wheeled units also keep each wheel as its own mesh.
12. **Never put keys, tokens or passwords in the repo.** It is public.

## Triangle budgets, close-up model

| Kind | Most triangles |
|---|---|
| `infantry` | 40,000 |
| `vehicle` | 160,000 |
| `aircraft` | 180,000 |
| `tank` | 200,000 |
| `building` | 220,000 |
| `ship` | 260,000 |

At most 24 meshes per unit: merge everything that doesn't move. These budgets are the **close-up (hero) model only** — the unit the player has zoomed into and its neighbours. At 100 units per team nobody renders 200 hero models: command-distance versions will be roughly 3,000–6,000 triangles, mid-range 20,000–40,000, added for all units together when the game is assembled. Author so simplification stays possible: clean silhouette, merged static parts, detail that can be dropped without the shape collapsing.

## What a unit exports

```js
export const meta = {
  id: 't-90m', name: 'T-90M', faction: 'russia', kind: 'tank',
  size: { hull: 0, width: 0, roof: 0, overall: 0 },  // published metres; overall has the gun forward
  contact: [0, 0],       // half length, half width of the shaded ground underneath
  shelter: [0, 0],       // half width, height that keeps the running gear dark
  gunLimits: [0, 0],     // lowest and highest gun angle in degrees
  sources: ['https://...', 'https://...'],
  known: []              // honest list of what is simplified or missing
};
export function build() {
  // returns { root, turret, gun, eye, muzzle }
}
```

- `eye` is an empty object where the first-person camera sits, looking along +x.
- `muzzle` is an empty object where shots leave the weapon, with +x pointing out.
- `turret` and `gun` are required for tanks. The viewer currently supports turreted ground vehicles and soldiers. The first aircraft, ship or building needs a `core/` change first.
- The paint shader reads height from the mesh's own coordinates. Keep mesh coordinates measured from the ground even when a part has its own pivot; the Abrams gun shows how.

## Adding a unit

1. Make a branch: `unit/<unit-id>`.
2. Collect published dimensions and reference for all sides. Note where sources disagree.
3. Copy the structure of `assets/usa/m1a2-abrams/unit.js`, not its shapes.
4. Build large to small: silhouette, main plates, running gear, weapons, optics, then bolts and stowage. Look at renders after each stage.
5. Write its `RULES.md` and add its line to `assets/index.js`.
6. Run `npm install`, then `npx playwright install chromium` once. After that:
   - `npm run shot -- <unit-id>` renders the five standard views.
   - `npm run check` must pass.
   - `npm run export -- <unit-id>` must succeed. A unit that doesn't export cleanly to glTF blocks merge exactly like a checker failure — portability is the point of building in the browser now.
7. Open all five renders beside the Abrams ones and fix what looks weaker.
8. Open a pull request with one unit in it. The project owner approves the look before it merges.

To see a unit live, run `npm start` and open `http://localhost:8080/#<unit-id>`.

## Platform and portability

The browser is where units are built; it may not be where the finished game runs. [DESIGN.md](DESIGN.md) records why, and the Godot test evidence. These rules keep the exit open:

- **Every unit exports.** `npm run export -- <unit-id>` (`tools/export.mjs`) must succeed for new and changed units. It preserves hull/turret/gun pivots, `eye`/`muzzle` (and soldier `head`/`weapon`) anchors, vertex colour, the `aP` paint data and decals. If your change breaks the exporter, fix the change or extend the exporter in the same pull request — never quietly drop data.
- **No browser-only tricks in a unit.** Paint and material data stays in the shared core materials and the `aP` attribute (edge, roughness, metalness, paint). No per-unit shaders, no effects that only exist in the viewer, nothing that can't be re-expressed in another engine's shader from the exported data.
- **Decals only through the shared `decal()`** in `core/parts.js`, using the Canvas2D subset the exporter can rasterise (filled paths, circles, stencil text). A decal needing more means extending the exporter too, in the same pull request. And a decal that is built must actually be added to the scene — check the renders.
- **Moving parts stay separate pivoted groups** (hard rule 11), anchors stay empty objects in the real places. The exporter and any future engine depend on that hierarchy.
- **Unresolved: mesh limit vs separate wheels.** Rule 11 wants every wheel its own mesh; the 24-mesh limit can't fit 18 wheel meshes plus hull, turret, gun and decals, so the Abrams merges them (see its `meta.known`). Don't silently pick a side for a new tracked or wheeled unit — flag it and let the owner decide before the next one.
- **When gameplay starts, simulation stays engine-free.** Units, orders, combat and pathing go in modules with no three.js imports, so a platform port is a renderer swap, not a rewrite. Rendering at scale means instancing — one instanced draw per unit-type part — not a `Group` per unit. Draw calls are the browser bottleneck long before triangles are.
- **Phone-first workflow.** The owner directs and reviews from a phone, often offshore. Everything must be code-built and headless-scriptable: no editor-only state in any engine, one command each for check, renders and export, and pull requests carry the renders and numbers the owner needs to judge the look on a phone. A PC is only for real-GPU performance and input-feel verification.
- **Decision gate.** The browser-vs-standalone call gets made on evidence, not opinion: prototype the smallest real match (15–20 units a side, pathing, shooting, one networked 1v1) and run the Godot stress scene on a real GPU first. Don't start a port, or gameplay that assumes a platform, before the owner makes that call.

## Ready to merge

- [ ] `npm run check` passes
- [ ] `npm run export -- <unit-id>` succeeds for every new or changed unit
- [ ] `RULES.md` is written, with every value marked Decided or Proposed
- [ ] All five renders are current: hero, side, rear, command, first-person (plus `squad.jpg` and `movements.jpg` for soldiers)
- [ ] No floating, overlapping or see-through parts in any view
- [ ] Soldiers: every movement looked at in the viewer, with no feet in the ground and hands on the weapon
- [ ] Turret and gun turn about the right points without cutting through the hull
- [ ] Faction is clear from the command view
- [ ] First-person view isn't blocked
- [ ] `meta.known` lists every shortcut taken

## For AI assistants

- Read [DESIGN.md](DESIGN.md) before proposing platform, scale or gameplay changes. Decisions recorded there are the owner's; don't relitigate them without new evidence, and say what the evidence is.
- Look at the rendered images yourself before saying a unit is finished. Passing the checker is not proof that it looks right.
- Report honestly: what you checked, what you didn't, and what is still weak.
- Don't loosen a rule, budget or check to make your work pass. Explain the problem and ask.
- Don't rewrite or reformat files you weren't asked to change.
- Never overwrite another person's unit. Suggest changes in a pull request.
