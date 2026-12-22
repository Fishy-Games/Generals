# Generals: design intention and decision record

This file records what the game is meant to be, the platform decision and the
evidence behind it, so contributors — people and AI — build in the same
direction without relitigating settled questions. The binding day-to-day
rules are in [AGENTS.md](AGENTS.md); this is the reasoning behind them.

Owner decisions recorded 2026-12-23. Update this file when a decision
changes, with the date and the evidence that changed it.

## The game

- Browser RTS for now: one map, USA vs Russia, 1v1 multiplayer.
- **Up to 100 units per team.** That number drives the performance
  architecture below; it is a requirement, not an aspiration.
- One continuous zoom from command view into a unit's first-person view.
  Every unit must hold up at both distances — recognisable by silhouette
  from above, convincing hardware in the foreground up close.
- Realistic, not stylised. Everything built in code; no downloaded models,
  textures, photos or sounds. Real vehicles from public reference, original
  work only.
- Current stage: units one at a time, finished to full quality in the
  viewer. No gameplay, bases or networking yet, and none starts until the
  owner asks.

## Game feel and match structure (owner decisions, 2026-12-23)

- **Decided:** the feel sits somewhere between realistic combined arms
  and arcade RTS. Realistic: the look, proportions, roles and counters —
  an anti-tank team is a genuine threat to a tank, close air support
  kills armour, anti-air keeps helicopters honest, and first-person skill
  matters. Arcade: compressed ranges and speeds so the map stays
  readable, and damage in hits-to-kill a player can count, so units
  survive long enough to react and zoom in. The test for every number:
  could a player understand why they won or lost that fight?
- **Decided:** base building and unit production. Not a fixed army, and
  not capture-point reinforcements.

## Unit roster

Every unit needs an equivalent in the rival force. The USA list below is
the owner's (**Decided**, 2026-12-23); the Russian equivalents are
**Proposed** until the owner marks them decided. The M1A2 Abrams and
Army Ranger are already built.

| Role | USA (Decided) | Russia (Proposed) |
|---|---|---|
| Main battle tank | M1A2 Abrams (built) | T-90M |
| Infantry fighting vehicle | M3 Bradley | BMP-3 |
| Light utility / scout | Humvee | GAZ Tigr |
| Medical vehicle | US military medical vehicle | BMM-80 ambulance |
| Heavy-lift helicopter | Chinook | Mi-26 |
| Attack helicopter | Apache | Ka-52 |
| Transport helicopter | Black Hawk | Mi-8/17 |
| Fighter | F-22 Raptor | Su-57 |
| Heavy support aircraft | AC-130 gunship | Tu-95 Bear bomber |
| Rifle squad | Army Ranger (built) | Motor Rifle squad |
| Anti-tank soldier | Anti-tank team | Kornet team |
| Sniper | Sniper | SVD sniper |
| Engineer | Engineer | Sapper |
| Medic | Medic | Medic |

Notes:

- **Decided:** the F-35B and V-22 Osprey are cut — neither has a
  Russian equivalent.
- **Decided:** the AC-130 is kept, with the Tu-95 Bear as its opposite.
  This pair is deliberately asymmetric: **Proposed** balance is the
  AC-130 as a slow orbit with continuous precision fire, vulnerable
  because it hangs around, against the Bear making bombing passes with
  area damage, then leaving to reload — harder to shoot down, less
  precise.
- **Proposed** specific variants where the owner named a role: the
  medical vehicle as an M997 Humvee ambulance, and the anti-tank team
  as a Javelin team.
- **Proposed:** the Mi-26 inherits the Chinook's resource-carrying and
  undersling-lift roles by equivalence (below), and the Mi-8/17
  inherits the Black Hawk's rappel role.

### Proposed additions

Not yet decided by the owner:

- **Close air support pair:** A-10 Warthog (USA) and Su-25 Frogfoot
  (Russia) — designed for the same job, and slow low-level gun runs
  suit first-person control.
- **Gap-fillers:** artillery (M109 Paladin / 2S19 Msta-S), rocket
  artillery (HIMARS / Tornado-S), ground anti-air (Stryker SHORAD /
  Pantsir-S1), wheeled APC (Stryker / BTR-82A), logistics truck
  (HEMTT / KamAZ-6560 — a logistics truck of some kind is required by
  the decided supply economy below; the specific vehicles are
  proposed), recon drone (RQ-7 Shadow / Orlan-10), mortar team and
  machine-gun team.

### Proposed build order and counters

- **Wave 1 (first playable match):** Abrams/T-90M, Bradley/BMP-3,
  Ranger/Motor Rifle, anti-tank teams, Apache/Ka-52, and one
  anti-air unit each — armour, infantry, anti-tank and air countering
  each other.
- **Wave 2:** Humvee/Tigr, Stryker/BTR-82A, Black Hawk/Mi-8/17,
  sniper, engineer, medic, artillery.
- **Wave 3:** Chinook/Mi-26, A-10/Su-25, F-22/Su-57,
  HIMARS/Tornado-S, logistics, drones, ambulance. Where the
  AC-130/Tu-95 pair sits in the waves is unspecified.
- **Counter loop (Proposed):** tanks beat IFVs, anti-tank infantry
  beats tanks, rifle squads beat anti-tank teams, IFVs shred infantry,
  helicopters kill armour, anti-air kills helicopters, artillery kills
  anything sitting still, close air support kills anti-air and armour
  but dies to fighters and anti-air. Every unit should have something
  it beats and something that beats it.
- **Overlaps to watch (Proposed):** Bradley, Stryker and Humvee need
  distinct jobs (fighting vehicle / fast transport / cheap scout) or
  one gets cut; Chinook and Black Hawk are separated by the mechanics
  below (bulk lift vs fast troop insertion); medic squad, ambulance
  vehicle and engineer repair need one healing/repair system — proposed
  split is medics heal infantry, engineers repair vehicles, and the
  ambulance is a mobile heal point.

## Buildings

**Decided:** bases are built and units are produced from them. The
building list itself is **Proposed** — the same buildings both sides,
with a faction look:

- Command centre, barracks (infantry squads), war factory (vehicles),
  airfield (helicopters and jets, heavy support aircraft as a
  top-tier unlock), supply depot, power plant, defence and anti-air
  turrets, repair bay, field hospital, radar.
- **Proposed:** engineers build and repair, rather than a separate
  builder/dozer unit — fewer units to make, and the engineer squad
  does double duty.

## Economy (owner decisions, 2026-12-23)

- **Decided:** supply trucks run to multiple supply points around the
  map. Supply points in the middle get contested, trucks need escorts,
  and raiding the enemy supply line is a real strategy.
- **Decided:** capturable oil derricks around the map pay an upfront
  sum on capture, then further money per tick while held.
- **Decided:** the Chinook can carry resources. Its balance is that it
  is fast to fly but slow to load, and it carries more than the land
  vehicle. It loads at supply points only, not at derricks.

Proposed tuning shape, numbers to test:

| | Supply truck | Chinook |
|---|---|---|
| Capacity | 1× | ~2.5× |
| Travel | Slow, terrain-bound | Fast, straight line |
| Load/unload | Quick | Slow — landed and vulnerable |
| Cost | Cheap | Expensive, needs airfield |
| Counter | Ground ambush | Anti-air and fighters |

- **Proposed:** derricks are captured by an engineer, need no trucks,
  and are a fixed target the enemy can raid or recapture — the
  map-control incentive, worth fighting over early.

## Signature mechanics (owner decisions, 2026-12-23)

- **Decided:** Chinooks can undersling-lift vehicles.
  **Proposed** limits: light vehicles only (Humvee/Tigr, ambulance,
  supply truck, anti-air vehicle) — the real Chinook sling limit is
  about 11 tonnes, so not a Bradley and not an Abrams, which keeps
  tanks road-bound. Slow to hook up and release, slower flying loaded,
  a big vulnerable target; used to drop a vehicle behind enemy lines
  or rescue a stranded one.
- **Decided:** Black Hawk soldiers can rappel out into buildings.
  **Proposed** shape: fast-rope a squad onto a rooftop or into a
  street with no landing needed, so it works in a town; hovering still
  while they rope down is the vulnerable moment, punishable by
  anti-air and rifle fire. It pairs with garrisoning — rappel onto a
  building and the squad goes straight inside.
- **Decided:** map buildings can garrison troops and provide cover,
  similar to Company of Heroes, and buildings are destructible in that
  style, with ruins giving cover.
  **Proposed** shape: neutral map buildings hold 1–2 squads firing
  from windows or rooftops, with a cover bonus and longer sight from
  upper floors; counters are grenades, flame, artillery and engineer
  demolition. The implementation is proposed as damage states plus
  collapse into cover-giving rubble, rather than full Company of
  Heroes section-by-section physics destruction — the same gameplay
  decisions at a fraction of the build cost. If the owner wants
  literal physics destruction, that is a separate decision to record.

## Platform decision: browser now, standalone later

**Decision (owner, 2026-12-23): keep building units in the browser, and
migrate to standalone later if the evidence supports it.** Assets must stay
portable in the meantime, so migration is an export, not a rewrite.
Godot is the tested migration candidate; the test lives in `godot/` and
its results are recorded below.

Why the browser is the right place to build units now:

- The whole asset pipeline is code: units are JS modules, the checker and
  screenshot renderer run headless, and AI contributors can diff, render
  and review everything as text. That pipeline is the project's main asset.
- A unit can be playtested from a link, including on a phone (the viewer
  supports touch and pinch). The owner builds as much as possible from a
  phone, often offshore — see "Phone-first workflow".
- 1v1 multiplayer lives or dies on friction. "Click this link, you're in
  the match" beats an install-and-update cycle, if the game stays browser.

Why standalone stays on the table:

- Scale headroom at 100 units per team: native rendering, threads, and
  instancing without fighting WebGL draw-call overhead.
- Steam as a shopfront, if selling the game becomes a goal (undecided).
- Input feel: pointer lock, raw mouse and gamepads are smoother native;
  browser first-person aiming works but Esc breaking pointer lock mid-fight
  is a real annoyance.

The deciding evidence does not exist yet, so the decision is deferred to a
gate (below), not made on opinion.

## Godot vs Unity

Godot is the migration candidate. Unity was considered and not chosen:

- **Godot:** scenes and scripts are plain text that AI contributors can
  diff, review and pull-request cleanly; MIT licence, free forever, no
  seats; MultiMesh instancing handles hundreds of units in a handful of
  draw calls, with movement simulated in our own code. Weaknesses:
  high-end realism takes more hand-rolled shader work, console ports need
  a third party, multiplayer services (lobbies, relay) are build-or-buy,
  and C# projects cannot export to web, so a Godot build with a C#
  simulation means no browser demo — the browser unit viewer remains the
  shareable demo instead.
- **Unity:** the higher ceiling. DOTS/ECS is built for tens of thousands
  of entities, HDRP gets closer to the current three.js look with less
  custom shader work, and terrain/vegetation tooling and the asset store
  are far deeper. Against it: prefab/scene GUIDs and editor-generated
  state make AI contributions and merges painful, DOTS complexity is
  overkill for 200 units, and licensing is per-seat past the free tier.
  Revisit only if the look must match HDRP-level realism, consoles enter
  the roadmap, or unit counts grow far beyond 100 per team.

## Godot test evidence (2026-12-23)

Tested with Godot 4.8-stable, Compatibility renderer, project in `godot/`
(fully code-built, no editor-only state). Exporter: `tools/export.mjs`,
pure Node, no new dependencies, deterministic output.

- `npm run check` passes: M1A2 Abrams 187,158 triangles / 8 meshes,
  10.05 × 3.73 m; Army Ranger 39,836 triangles / 4 meshes.
- Export: Abrams `.glb` 8.04 MiB, 198,852 welded vertices, 4 embedded
  decal textures; Army Ranger 1.31 MiB and also exports cleanly.
  Hull/turret/gun pivots, `eye`/`muzzle` anchors, vertex colour and the
  `aP` paint data (packed into UV channels) all survive; a Godot shader
  re-implements the weathering from that data.
- Look: the exported Abrams in Godot is recognisably the same tank —
  silhouette, weathering, chevron and "LAST LIGHT" decal, correct
  first-person layout. It reads flatter and warmer than the three.js
  hero render, and the test environment is bare: the unit came across,
  the coastal world dressing did not. That is shader/environment work,
  not an asset problem.
- Stress scene: 200 Abrams (100 per team) as three MultiMeshes
  (hull/turret/gun, varied turret yaw and gun pitch) measured
  **20 draw calls and 467,810 primitives** at the stress camera
  (1280×720), thanks to instancing plus Godot's import auto-LOD. The
  200 × 187,158 ≈ 37.4M-triangle worst case never materialises.
- Caveat: frame times were measured on Mesa llvmpipe software rendering
  in a VM (stress scene ~7.2 s/frame, hero ~300 ms) and say nothing
  about a real GPU. The remaining evidence is running the stress scene
  on the owner's PC; commands are in `godot/README.md`.

Conclusion so far: asset authoring can stay in the browser pipeline
without painting the project into a corner. The bottleneck at
100-a-side is triangle/LOD budget, not unit count — on either platform.

## Performance architecture (100 units per team)

These are intentions to design for now, not systems that exist yet:

- **LOD tiers.** The triangle budgets in AGENTS.md are the close-up hero
  model only: the unit zoomed into and its neighbours. Command-distance
  versions should be roughly 3,000–6,000 triangles, mid-range
  20,000–40,000. Nobody renders 200 hero models, on any platform.
  Auto-LOD (as in the Godot test) is a safety net, not a substitute for
  authored or generated LODs with clean silhouettes.
- **Instancing.** Rendering at scale is one instanced draw per unit-type
  part (hull, turret, gun), with per-instance transforms for turret yaw
  and gun pitch — not a `Group` per unit. In the browser, draw calls are
  the bottleneck long before triangles: 200 units at ~8 meshes each is
  ~1,600 draw calls, doubled for shadows.
- **Simulation.** 200 units pathfinding, targeting and shooting is a
  modest load with a spatial grid, flow-field pathing and a 10–20 Hz
  decision tick. Keep simulation modules free of three.js imports so a
  platform port is a renderer swap.
- **Scenery needs the same discipline.** The current viewer world is
  millions of triangles of grass, rocks and scrub with no LOD and
  frustum culling disabled on instanced foliage. Fine for one tank in a
  viewer; it must be culled and LOD'd before it is a battlefield.
- **Networking model is undecided** (authoritative server vs lockstep).
  Deterministic unit building is already required; whether the
  simulation must be deterministic depends on that choice.

## Phone-first workflow

The owner directs and reviews from a phone, often offshore. That is a
design constraint, not a preference to work around:

- Everything code-built and headless-scriptable. No editor-only state in
  any engine — if a scene cannot be rebuilt from the repo by one command,
  it does not count.
- One command each for check, standard renders and export; agents or CI
  run them and post renders and numbers to the pull request.
- The owner does direction and taste from the phone: look approval,
  proportions, what to build next. A PC is only for real-GPU performance
  and input-feel verification.
- Known cost: iteration on game feel is slower than a browser build that
  can be playtested instantly on the phone. Accepted for unit and
  systems work; revisited at the decision gate.

## Decision gate

Before committing to a gameplay platform:

1. Prototype the smallest real match: 15–20 units a side, pathing,
   shooting, one networked 1v1. Test it on a mid-range laptop.
2. Run the Godot stress scene on a real GPU and record the frame rate.
3. Owner decides browser vs standalone (Godot) on that evidence.

Until then: no port, and no gameplay that assumes a platform.

## Migration checklist (when/if standalone is chosen)

- [ ] Exporter covers every unit kind (vehicles, soldiers, and later
      aircraft/ships/buildings) — `npm run export` green across
      `assets/index.js`, ideally enforced by CI.
- [ ] Paint/weathering shader re-implemented in the target engine from
      exported `aP` data, look approved against the standard renders.
- [ ] LODs generated or authored per unit (command/mid/hero tiers) and
      instanced rendering of all moving parts proven at 200 units.
- [ ] World/environment rebuilt or exported, with scenery LOD and
      culling; the browser world does not come across automatically.
- [ ] Simulation modules engine-free (no three.js imports) and running
      headless for networking tests.
- [ ] Networking model chosen; 1v1 prototype played end to end.
- [ ] Real-GPU performance verified at 100 units per team.
- [ ] Browser viewer kept as the asset lab and shareable demo, or
      formally retired by the owner.

## Settled on 2026-12-23

- **The master ruleset is settled.** `AGENTS.md` is the owner's approved version. Where this file and
  `AGENTS.md` differ, `AGENTS.md` wins.
- **Mesh limit vs separate wheels:** copies of one mesh count once. The Abrams now has separate wheels
  and rolling tracks and uses 14 of its 24.
- **Fixed on the Abrams:** SD-21 numbers added and visible, barrel shortened so overall length is 9.78 m
  against 9.77 m published, a skirt handle that crossed the chevron removed.
- **Fixed in shared code:** marking wear no longer uses random numbers.
- **Checker:** now covers hull length, roof height, pivots, camera and muzzle direction, repeat builds,
  random numbers anywhere in a build, missing or hidden markings, source addresses, duplicate ids and
  out-of-date renders.
- **Automatic checks:** `.github/workflows/check.yml` runs the checker and exporter on every pull request.

## Known issues

- **Godot stress scene needs updating.** It draws only the hull, turret and gun. Wheels and tracks are now
  separate, so it has to draw `road_wheel_1_right_mesh`, `idler_right_mesh`, `sprocket_right_mesh` and
  `track_right` as well, or its tanks have no running gear. The 20 draw calls measured earlier will rise.
  `godot/main.gd` also puts the paint shader on those three meshes by name, so the new ones need adding there too.
- **Soldiers can't use that method as it is.** Godot's MultiMesh doesn't play skeletons. 100 squads is 500
  animated soldiers, so distant ones need their movements baked into a texture or played at a lower rate.
  This is untested and may matter more than the tanks.
- **No licence.** The repo is public without one, so nobody else has clear rights to reuse or contribute.
  The owner has to choose.
- **Scenery** is about 3.9 million triangles with no lighter versions.
- **The viewer needs the internet:** three.js and the font load from outside.
- **Fog** replaces part of three.js's own shader code. Safe while the version stays pinned.

## Undecided

Not decided, and not to be assumed by contributors: Steam release,
monetisation, consoles, networking model, map size, and whether the
finished game is browser or standalone. The decision gate above settles
the last one. The roster, economy, game feel and base building were
decided on 2026-12-23 and are recorded above; items there marked
Proposed are still proposals, not decisions.
