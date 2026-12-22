# Generals in Godot (pivot test)

This folder tests whether the code-built units can move to Godot for a
standalone game at up to 100 units per team, without giving up the browser
unit viewer as the asset lab. It is a test, not a port: one exported Abrams,
a paint shader approximating `core/world.js`, comparable camera views, and a
200-tank MultiMesh stress scene.

Tested with **Godot 4.8-stable** (official Linux x86_64 build), Compatibility
renderer. The project is code-built: `main.tscn` is a single node running
`main.gd`, which builds the environment, cameras and stress field in code.
There is no editor-only scene state to reproduce.

## Phone-first workflow

Kurt builds as much as possible from his phone, so this setup is designed for
that: he directs and reviews from the phone (PRs, screenshots, stats), while
agents or CI run the export, import, renders and stress test headlessly with
the one commands below. A PC is only needed for the things a phone can't
judge: real-GPU frame rate, input feel, and final look approval. Nothing in
this test requires opening the Godot editor.

## Reproduce it

From the repo root:

```sh
npm install
npm run check                 # unit budgets etc. (AGENTS.md)
npm run export -- m1a2-abrams # writes godot/assets/m1a2-abrams.glb + .json
```

The `.glb` is generated and gitignored (about 8 MiB for the Abrams); the
exporter is deterministic, so re-running it produces the identical file.

Then, with Godot 4.8 on PATH as `godot`:

```sh
godot --headless --path godot --import   # one-off import; .import files are committed
godot --path godot -- --view=hero --shot=res://screenshots/hero.png
godot --path godot -- --view=side --shot=res://screenshots/side.png
godot --path godot -- --view=command --shot=res://screenshots/command.png
godot --path godot -- --view=first-person --shot=res://screenshots/first-person.png
godot --path godot -- --view=stress --shot=res://screenshots/stress.png
```

Each run prints one `STATS` line (average frame ms over 30 measured frames
after warm-up, draw calls, primitives) and saves the screenshot, then quits.
On a headless Linux box without a GPU, prefix with
`xvfb-run -a godot --rendering-driver opengl3` — that renders on Mesa
llvmpipe (software), so frame times there say nothing about a real GPU; use
them only to confirm it runs and to compare draw calls/primitives.

## How the export works

`tools/export.mjs` is pure Node (no new dependencies). It runs the unit's
`build()`, welds vertices, and writes binary glTF:

- Node hierarchy preserved with real pivots: `hull`, `turret` (with
  `turret_mesh`, `gun`, `eye`), `gun` (with `gun_mesh`, `muzzle`), decals.
- Vertex colour in `COLOR_0` (linear, from `core/parts.js`).
- The `aP` paint attribute packed into UV channels Godot shaders can read:
  `TEXCOORD_0 = (edge, roughness)`, `TEXCOORD_1 = (metalness, paint/2)`
  (paint exceeds 1 for camouflage shifts),
  unsigned-byte normalised. `vehicle.gdshader` reads them as `UV`/`UV2` and
  re-implements the weathering (dust, streaks, chips, edge wear, sheltered
  running gear) from object-space position.
- Decal textures embedded as PNG. The exporter records the canvas draw calls
  `decal()` makes and rasterises them itself (filled paths, circles, stencil
  text); a future decal using more of Canvas2D means extending that subset.
- `Math.random` is seeded during `build()`, so decal wear is identical on
  every export.
- Axes: units are authored +x forward, +y up, +z right, which is already
  right-handed, so coordinates export unchanged and Godot's importer keeps
  them: in this project **+x is the tank's forward**. A real game would
  probably wrap units in a node rotated to Godot's -z-forward convention.

Known export limitation: only what `build()` actually adds to the scene is
exported. (At the time of writing the Abrams' SD-21 side decals are built but
never added in `unit.js`, so they are absent here too — same as the browser.)

## The stress scene

`--view=stress` places 200 Abrams (100 per team, facing each other) as three
MultiMeshes — hull, turret and gun instanced separately, turret yaw and gun
pitch varied per instance from the exported pivots. Decals are omitted at
that distance. At full close-up detail that is 200 × 187,158 ≈ 37.4M triangles, but Godot's
glTF import generates LODs (`meshes/generate_lods` in the committed `.import`
file) and MultiMesh picks them per instance: at the stress camera the whole
scene measured **20 draw calls and 467,810 primitives** (Godot 4.8,
Compatibility renderer, 1280×720). Frame time there was ~7.2 s/frame on Mesa
llvmpipe software rendering in a VM — meaningless for a real GPU, and exactly
the check that needs Kurt's PC. A real game still wants authored LODs
(command-distance units at a few thousand triangles, hero detail only near
the camera) on any platform, browser or standalone; auto-LOD is a safety net,
not a substitute.

## What this decides

- If the exported Abrams in Godot looks like the same tank as
  `assets/usa/m1a2-abrams/hero.jpg`, asset authoring can stay in the browser
  pipeline and the platform decision can wait for a gameplay prototype.
- The stress scene's draw calls (single digits for 200 tanks) vs its
  primitive count shows the bottleneck at 100-a-side is triangle/LOD budget,
  not unit count — in Godot and in the browser alike.
