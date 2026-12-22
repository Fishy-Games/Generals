# Generals: rules for everyone, people and AI

Read this whole file before changing anything. If a request conflicts with a rule here, say so and ask before going ahead.

## The game

A browser RTS. One map, two factions (USA and Russia), 1v1 multiplayer. The mouse wheel zooms in one continuous move from the command view into a unit's first-person view, so every unit must hold up at both distances.

**Current stage: units one at a time.** Each unit is finished to full quality on its own in the viewer. Gameplay, bases and networking come later, when the units are brought together. Don't start on those unless the project owner asks.

## The quality bar

`assets/usa/m1a2-abrams` is the approved standard. A new unit must look like it belongs in the same photograph.

- **Realistic, not stylised.** Real proportions, worn paint, dust, bolts, stowage. No cartoon shapes, neon, glowing outlines or clean plastic surfaces.
- **Recognisable at a glance** from the command view by silhouette alone.
- **Convincing in first person**, with real hardware in the foreground of the view.
- **Bevelled edges.** Real metal has no razor edges, and the bevels catch the low sun.
- **Detail where the eye goes:** weapons, optics, hatches, running gear, stowed kit. Leave some large plates calm.

## Folders

| Path | Holds |
|---|---|
| `assets/<faction>/<unit-id>/unit.js` | One unit: its `meta` and `build()` |
| `assets/<faction>/<unit-id>/*.jpg` | The five standard renders of that unit |
| `assets/index.js` | The list of units, one line each |
| `core/builder.js` | Mesh builder: bevelled solids, turned parts, tubes, bags |
| `core/sculpt.js` | Organic shapes: bodies, clothing folds, gloves, boots, webbing straps |
| `core/parts.js` | Shared colours, camouflage, bolts, markings |
| `core/world.js` | Light, sky, sea, terrain, plants, vehicle paint and soldier materials |
| `core/viewer.js` | Camera, zoom, input, post-processing |
| `tools/` | Checker, screenshot renderer and glTF exporter (`npm run export`) |
| `godot/` | Godot pivot test: exported units, paint shader, 200-unit stress scene (see `godot/README.md`) |

Faction is `usa` or `russia`. Unit ids are lower case with hyphens, such as `t-90m` or `ah-64-apache`.

## Soldiers

`assets/usa/army-ranger` is the standard for people.

- Use `infantryMat(meta)`. Pick surfaces from `CLOTH` and `camo(n)` in `core/parts.js`; give each pouch a different `n` so the pattern breaks at the seams.
- Sculpt bodies, sleeves, gloves and boots with `core/sculpt.js`. Build hard kit with `core/builder.js`.
- Shape the hands round the weapon. No mitten hands, no gaps between fingers and grip.
- A new faction needs its camouflage colours added to `CAMO` first, as a `core/` change.
- `build()` returns `{ root, head, weapon, eye, muzzle }`. `head` is hidden in first person.
- Soldiers are true to scale and appear as a squad, normally five. Set `meta.squad`. All members share one set of meshes, and the player zooms into the leader. A squad adds a sixth standard render, `squad.jpg`.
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
9. **No `Math.random` in a unit.** The same code must build the same unit for both players.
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

At most 24 meshes per unit: merge everything that doesn't move. Lighter versions for distance will be added for all units together when the game is assembled.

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
5. Add its line to `assets/index.js`.
6. Run `npm install`, then `npx playwright install chromium` once. After that:
   - `npm run shot -- <unit-id>` renders the five standard views.
   - `npm run check` must pass.
7. Open all five renders beside the Abrams ones and fix what looks weaker.
8. Open a pull request with one unit in it. The project owner approves the look before it merges.

To see a unit live, run `npm start` and open `http://localhost:8080/#<unit-id>`.

## Ready to merge

- [ ] `npm run check` passes
- [ ] All five renders are current: hero, side, rear, command, first-person
- [ ] No floating, overlapping or see-through parts in any view
- [ ] Turret and gun turn about the right points without cutting through the hull
- [ ] Faction is clear from the command view
- [ ] First-person view isn't blocked
- [ ] `meta.known` lists every shortcut taken

## For AI assistants

- Look at the rendered images yourself before saying a unit is finished. Passing the checker is not proof that it looks right.
- Report honestly: what you checked, what you didn't, and what is still weak.
- Don't loosen a rule, budget or check to make your work pass. Explain the problem and ask.
- Don't rewrite or reformat files you weren't asked to change.
- Never overwrite another person's unit. Suggest changes in a pull request.
