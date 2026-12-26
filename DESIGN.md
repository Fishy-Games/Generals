# Generals: design intention and decision record

This file records what the game is meant to be, the platform decision and the
evidence behind it, so contributors — people and AI — build in the same
direction without relitigating settled questions. The binding day-to-day
rules are in [AGENTS.md](AGENTS.md); this is the reasoning behind them.

Owner decisions recorded 2026-12-23. Update this file when a decision
changes, with the date and the evidence that changed it.

## The game

- Browser RTS for now: USA vs Russia, multiplayer with 1 or 2 people in each army. Three maps are built so
  far: a small town, a Los Angeles squeezed into 2 km, and Dry River, a 2 km
  open valley.
- **Up to 100 units per team.** That number drives the performance
  architecture below; it is a requirement, not an aspiration.
- One continuous zoom from command view into a unit's first-person view.
  Every unit must hold up at both distances — recognisable by silhouette
  from above, convincing hardware in the foreground up close.
- Realistic, not stylised. Units are built in code. Buildings are built
  in code or made from approved model files. The map may also use approved
  generated props and free CC0 textures and models (see
  AGENTS.md); no other downloaded models, textures or photos. Free
  sounds are allowed, true to the real equipment. Real vehicles from
  public reference, original work only.
- Current stage (2026-12-25): 40 units, 34 buildings and defences, two places
  on the map that belong to nobody, and three maps are built, and the owner has started gameplay: see
  [The first playable battle](#the-first-playable-battle). Money and base
  building came next, at the owner's request. Playing with friends was asked
  for by the team on 2026-12-26. No first-person control in a battle yet, and
  none starts until the owner asks.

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

## Map evidence (2026-12-24)

Measured in Chrome on one PC with a separate graphics card. A mid-range laptop and a real phone
have not been measured.

- **LA map:** 2 km across with over 1,000 buildings. The heaviest street
  views draw about 1.1 million triangles, under the 1.5 million target for a
  battle. The middle frame took 0.8 to 4 ms.
- **Phone version, emulated on the PC:** 273 MB kept in memory, 451 MB at
  its highest.
- **Lighter copies work.** The LA map makes them from the full models when it
  loads (`core/map/la/lighter.js`), and shows markers instead of units from
  high up. It is a start on the lighter versions below, not all of them.
- **Not tested:** 200 units moving and fighting on it.

## Performance architecture (100 units per team)

The first battle uses lighter copies, drawing many of a kind at once, and
battle rules without three.js. Measured on 2026-12-24, one view each: 1.13 million triangles
and 119 draw calls in a fight on a computer, 0.27 million and 43 on the
phone setting. The rules alone, with 100 units a side, took about 1 ms a step
and 59 ms at worst. Drawing 100 a side, a real phone and a real graphics
card are untested. The aims:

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
- **Network model (decided by the team, 2026-12-26):** a small server keeps
  the turns and knows no rules (`server/`). All pages work out the same battle
  from the same turns (`core/game/online.js`).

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

Until then: no port, and no gameplay that assumes a platform. The first
battle keeps to this: its rules are separate from the browser drawing.

## Migration checklist (when/if standalone is chosen)

- [x] Exporter covers every unit kind built so far (vehicles, soldiers,
      aircraft and buildings) — `npm run export` is green across
      `assets/index.js`, and CI runs it on every pull request. No ship
      exists yet, and the maps are not exported.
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

## How the game should feel (owner decisions, 2026-12-23)

These were agreed in pull request 8, which was merged into a side branch and never reached the main version.
Money rules are in [TODO.md](TODO.md), which is newer.

- **Decided:** the feel sits between realistic combined arms and an arcade RTS.
  - Realistic: the look, sizes, roles and what beats what. An anti-tank team is a real threat to a tank,
    close air support kills armour, anti-air keeps helicopters honest, and first-person skill matters.
  - Arcade: ranges and speeds are squeezed so the map stays readable. Damage is in hits a player can count,
    so units live long enough to react and zoom in.
  - The test for every number: could a player understand why they won or lost that fight?
- **Decided:** players build bases and make units from them. Not a fixed army, and not reinforcements
  earned by holding points.
- **Decided:** troops can go inside map buildings and use them for cover. Those buildings can be destroyed,
  and the ruins give cover too.
  - **Proposed:** a building holds 1 or 2 squads, who fire from windows or the roof, with a cover bonus and a
    longer view from upper floors. Grenades, flame, artillery and engineers get them out. Buildings go through
    damage stages and then collapse into rubble, rather than breaking apart piece by piece.
- **Decided:** the F-35B and V-22 Osprey are left out, because Russia has no equivalent.
- **Decided:** the Chinook flies fast but loads slowly, and carries more than the supply truck. It loads at
  supply points only, not at oil derricks.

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
- **Who owns which contribution.** [LICENSE.md](LICENSE.md) says all rights reserved since 2026-12-25. What the contributors agree between them is not written down yet, and should be before the game is sold.
- **Scenery in the unit viewer** is about 3.9 million triangles with no lighter versions. The three maps have
  their own, lighter scenery.
- **The viewer needs the internet:** three.js and the font load from outside.
- **Fog** replaces part of three.js's own shader code. Safe while the version stays pinned.

**Decided by the owner (2026-12-25):** ideas and jobs move out of the documents into [issues](https://github.com/Fishy-Games/Generals/issues), one each, so people can work through them at their own pace.

## Undecided

Not decided, and not to be assumed by contributors: Steam release,
the game's name ("Generals" is also the name of a Command & Conquer game),
monetisation, consoles, which map the game ships with,
weapon ranges, and whether the finished game is browser or standalone.
The units, buildings and features to make are
[issues](https://github.com/Fishy-Games/Generals/issues). Weapon ranges will be set for each unit and kept
shorter than real life. The ones on the LA map are only proposals. The decision gate above settles the last one.

## Keyboards

**Decided by the owner (2026-12-26):** US English keyboards only, for now. Keys go by the letter they type. A player can change them in the tuning panel.

## The Dry River map

`river.html`, with its layout in `core/map/river/land.js` and what stands about in `core/map/river/dress.js`. Everything here is Proposed.

- **Same for both sides.** One half is the other turned half way round. `npm run check` tests this.
- **Three ways across:** the bridge through the town is shortest (about 1,660 m by road), the two fords are longer (about 2,190 m) and open. No vehicle can cross anywhere else.
- **Four kinds of country:** farmland, pine forest, red rock with cliffs, and the river bed with pools. The ground climbs in steps from the river to the bases.
- **Villages:** five on each side besides the town, joined by lanes. Vehicles stand to one side, so every road keeps a lane at least 4.2 m wide. `npm run check` tests this.
- **Vehicles are generated props:** a saloon, estate car, off-roader, army lorry and tractor left behind, and a burnt car, pickup, bus and tanker. Cars and tractors built in code were tried and the owner turned them down. To stay under 250,000 triangles, this map draws lighter copies (`mid.glb`) close to, and lighter still (`light.glb`) further off. With the water tower that makes 10 different props, the most allowed.
- **Fences are built in code** (`core/map/river/farm.js`): stone wall, post and wire, split rail, boards, roofing sheet and steel gates. Each yard has its own kind.
- **Walls and fences block every unit.** The route-finding in `core/map/river/paths.js` works on 5 m squares and treats each piece as a line. A vehicle needs a gap of 3.8 m, a soldier 0.8 m. They stand at least 2.3 m back from roads. `npm run check` tests that they block, and that they never cut off a road, village or yard. Tanks crushing fences isn't built.
- **Money is back on the map, in fixed places.** The owner had it taken off on 24 December 2026, and asked for it again the same day: supply caches and oil wells at important places and at each home base. They are in `SITES` in `core/map/river/land.js`, six of each a side.
- **Still open:** whether the distances feel right. It can be played now, but the owner hasn't given a verdict yet.

## Light on the maps

**Decided by the owner (2026-12-24):** lift the graphics a little with an HDRI sky, better materials and soft shadows. Leave the units as they are. The light was too uniform across the map.

**Proposed**, how it is done, all in `core/map/light.js`:
- **Sky:** Table Mountain 1 from Poly Haven (CC0). It is seen, and it also lights the shade.
- **Higher sun:** 24 degrees on the maps, 16 in the unit viewer. At 16 degrees level ground hardly catches the sun, which is why everything looked equally dull. The viewer keeps its own light, so approved units look the same there.
- **Cloud shadows** are faint and drift slowly over the ground. They are only for looks and hide nothing. The clouds in the sky stand still.
- **The sun creeps** 12 degrees round in half an hour on Dry River, so shadows shift too slowly to see. Nothing goes from day to night during a battle. The owner wants this kept small.
- **Night is a choice made before the battle** ([issue 67](https://github.com/Fishy-Games/Generals/issues/67)). Decided by the owner (2026-12-26): it is set before the game starts and is the same for all players. It is part of the battle, like Quick: the one who makes a game with friends chooses it, a saved battle remembers it, and nobody can change it on the way. **Proposed:** challenges and the first battle are by day. It only changes the picture: everybody sees and shoots as far as by day. Moonlight, stars, floodlights on buildings, headlights, street lamps in the villages, a lamp at every cache and well. Fires and explosions light what stands near them. A lamp burns only where the player already sees the unit, so it gives nothing away.
- **Night vision and thermal** ([issue 229](https://github.com/Fishy-Games/Generals/issues/229), first stage): M looks through night vision; Y looks through a thermal sight while a tank or attack helicopter is selected (which key and that rule are proposed, until there is first person in the battle). Only that player's picture changes. `core/map/river/vision.js` draws it; `core/game/heat-marks.js` says which engines and barrels are still hot. At night tracers are red for the Americans and green for the Russians.
- **Running dark** ([issue 229](https://github.com/Fishy-Games/Generals/issues/229)): at night K switches a vehicle's lights off and on, O its engine. With lights off nothing shines out, and only its own side sees the dim dashboard glow. With the engine off a ground vehicle is silent, cannot drive, turns its turret slowly and, after 8 seconds, no longer shows to thermal sights. Any other order starts the engine, which takes 3 seconds (numbers proposed, `core/game/stealth.js`). Sight ranges are not changed yet.
- **How the lamps work:** `core/map/river/night.js` draws them all from above into one small picture, and every surface looks up there how much light falls on it. So a hundred lamps cost one drawing. `core/game/lamps.js` says what shines. Houses in the way don't throw a shadow in lamp light.
- **Haze** lies in the low land by the river.
- **Ground pictures on Dry River:** a dry grass surface from Poly Haven takes the place of the scorched earth it never used. Two photographs from the air add what shows from the command view: scrapes in bases and towns, stones in the open. Phones get relief on the ground too. Plaster, brick and block walls are twice as sharp. All CC0. No ground was made with AI.
- **Shadows** are about as soft as real ones: sharp close to, softer from the command view. They don't yet get softer further from what casts them.
- **Ground on Dry River:** greener hollows, straw-coloured rises and bare earth, in patches a few hundred metres wide.

## Lighter units in battle

**Proposed.** `core/map/la/lighter.js` makes them with the simplifier that comes with three.js, which removes the corners that change the shape least. `core/game/gear.js` draws wheels and tracks afresh, because simplifying them left lumps. An Abrams is about 21,000 triangles nearby and 4,800 from the command view, or 9,500 and 3,400 on phones. On a PC the nearest vehicle of each kind is the real model. Wheels and tracks on the light copies don't turn.

## Build order and the two kinds of money

**Decided by the owner (2026-12-24 and 25):**
- Nobody starts with units. The command centre is already there. Everything else is made by the player.
- There are two kinds of money: **supplies** from the caches and **oil** from the wells. Each home base has one cache and one well.
- Every well has to be captured, the one at home too.
- A barracks comes before a war factory.

**Proposed**, and how the game works now:

| Step | What | Price | Needs | Gives |
|---|---|---|---|---|
| 0 | Command centre | Free, already there | | Engineers, power for two buildings |
| 1 | Engineers | $500 | Command centre | They put up every building |
| 2 | Supply centre | $1,500 | Engineers | Supplies. One truck comes with it, more cost $500 |
| 3 | Barracks | $800 | Engineers | Rifle squads, $300, and anti-tank teams, $500 |
| 4 | The oil well at home | $500 for the upgrade | Barracks, a rifle squad | Oil |
| 5 | Power plant | $800 | Engineers | Power for the rest |
| 6 | War factory | $2,000 | Barracks, power plant | Tank, $600 + 600 oil. Carrier or air defence, $500 + 400 oil |
| 7 | Heliport | $2,000 | Power plant | Attack helicopter, $600 + 900 oil |
| 8 | Repair bay | $1,000 | War factory | Nothing. It repairs and rearms vehicles |
| 9 | Base radar | $1,500 | Barracks, power plant | A spy drone, $300 a flight |
| 10 | Airfield | $2,000 | War factory | Fighter jet, $1,000 + 1,500 oil. Heavy plane, $1,600 + 2,400 oil, once it has the big hall |
| 11 | Research centre | $2,000 | War factory | Better armour for the whole side, $800 to $3,500 a level |
| 12 | Mobile command post | $2,500 + 500 oil | War factory | Unpacks once into a second command centre, with its own range to build in |

**What needs oil:** tanks, vehicles, helicopters and planes. Buildings, soldiers, trucks and upgrades need supplies only, so a player without oil can always train a squad and take a well.

**Amounts:** $5,000 of supplies and no oil at the start. A truck brings $450 a trip. **Caches never run out (Decided by the owner, 2026-12-26):** battles went on after the money had gone. One truck loads at a time, so more caches still bring more. **The command centre takes supplies too,** but only when no supply centre is closer to the truck (Decided by the owner, 2026-12-26). A well gives 500 oil when it is taken, then 200 every 20 seconds. Truck loads were made half as big again because oil no longer pays in dollars.

**Measured,** going for supplies first: first soldiers at 2:41, the home well at 4:11, the war factory at 5:14, the first tank at 5:44. Four trucks bring about $1,400 a minute and one well 600 oil.

**The first try at the prices was wrong:** a tank at $800 + 400 oil left the computer with 47,000 oil it couldn't use. Now both kinds run short at times.

**The Normal computer player** may now keep 36 fighting units instead of 26. With 26 it sat on supplies and oil it couldn't use and took over 40 minutes to finish off Easy.

**Still to decide:** where the hospital and the defences fit. The units that aren't in the battle yet have no oil price.

## Build range, mobile command post and radar

**Decided by the owner (2026-12-24):** the base radar is next. Buildings can only go up within a range round the command centre. A mobile command post, made at the war factory, unpacks once into a command centre. Units should cross the terrain without sinking in or jerking.

**Proposed**, everything else here:
- **The range is 220 m.** The supplies and the oil well at home, about 140 m away, are inside it. The next supplies, 490 m away, are not, so a second base there needs a mobile command post.
- **Decided by the owner (2026-12-26): buildings can stand on roads.** Vehicles drive round them. The river, houses, walls and wrecks still stop a building.
- **Asked for by the owner (2026-12-26), numbers Proposed:**
  - **A machine gun nest comes with its team.** The price covers both, so building and selling one is no cheap way to a team. The new anti-tank post works the same way. Neither fires when it is empty.
  - **Units without an order act by themselves.** Each has a stance: aggressive, defensive (the usual one), hold ground or hold fire. A defensive unit goes at most about 60 m further than its weapons reach, then back. Mobile air defence, snipers, scouts and machine gun teams stay where they are unless told otherwise. The computer player moves its own units, so stances are only for a person's (`core/game/stance.js`).
  - **Medics and engineers help by themselves** within 60 m, then medics go back to their place. Engineers come from the barracks too, and leave the last $100 alone.
  - **Holding the right button down says which way units look.** With units selected the camera then turns with Q and E, or with Alt and the right button.
  - **Holding the left button down turns a building,** in steps of 15 degrees, and Shift places several. A gate takes the place of two whole wall pieces. A wall piece costs $25.
  - **Units set off at once.** A vehicle that stands still swings round 1.8 times as fast, and rolls while it still turns. A person's units get their route before the computer's.
  - **An orange area on the ground shows how far and how wide a building can shoot,** while it is placed and while it is selected (`core/game/arcs.js`). An empty bunker or tower shows a rifle squad's range. Hills and houses can still be in the way.
  - **Soldiers shoot out of a bunker on every side,** on the door side out of the door. The slits point the way the player drags.
- **Vehicles went back into the war factory (fixed 2026-12-26).** Their route was worked out while they were still inside, so it led back through the building. It now starts where they come out. The repair bay and the hospital had the same fault.
- **The ring shows only while placing a building,** on the ground and on the small map.
- **The post costs what a command centre did, plus 500 oil,** and moves slowly enough that it needs an escort.
- **The drone shows 250 m round a place for 60 seconds.** 120 m, the first idea, is less than a tank sees by itself. The radar and one flight cost $1,800.
- **The computer uses all three.** Normal opens a second base and Hard a third.
- **Vehicles stand on the ground as it is drawn.** The ground is a net of triangles, which can differ from the true shape by over a metre on phones. The battle itself still uses the true shape, so both players get the same one. In `core/map/skin.js` and `core/game/ride.js`.
- **Vehicles see wrecks ahead and steer round them,** in `core/game/steer.js`. Before, they drove at them and were pushed aside, up to a metre at once.
- **Road speed comes and goes over 2 seconds.** Driving along the edge of a road used to switch it on and off twice a second.
- **Hard attacks less often with more units:** 16 at first instead of 8. With the old waves it ran out of supplies before it could finish.
- **Hard waits for its whole attack,** up to 9 minutes longer than planned, and then goes with what it has. Before, it sent 4 units after 8 minutes. They were lost, and nobody guarded its trucks. After 22 minutes 24 units are enough. It used to fall to 8, but supplies never run out now, so small attacks were lost while the enemy built up again. With that, Hard beat Normal in 5 of 5 test battles, in 39 to 48 minutes (2026-12-26).
- **Hard trains two anti-tank teams for every rifle squad.** Normal and Easy do the opposite. Between computer players a rifle squad destroys 0.1 to 0.3 of its price, a tank 1 to 3 times its price and an anti-tank team 2 to 5 times.

## Artillery strike

**The owner asked (2026-12-26)** for features that players of strategy games enjoy, where they suit this game. This is the first. Everything here is **proposed**.

- **Why a strike:** a base behind walls and towers was hard to break, and matches should not last for hours (Decided). What a scout or the drone finds can now be hit.
- **It is called from the command centre,** because the radar only sends up a drone (Decided). It needs a research centre, so it comes late.
- **The warning makes it fair.** Whoever moves at once gets away. It is meant for what stands still: buildings, and units nobody looks after.
- **The guns can be seen** (the owner asked, 2026-12-26). The research costs $2,500 (Decided). Three howitzers with crews then stand beside the command centre and fire in time with the strike (`core/howitzer.js`, `core/game/battery.js`). They are only for show: they can't be hit, and units can drive through them. There is nothing to destroy except the research centre, which stops them.
- The rules are in `core/game/barrage.js`, the numbers under `strike` in `data.js`, and `tools/barrage.mjs` tests it.

## The repair bay and its surface

**Decided by the owner (2026-12-24):** the repair bay is next, with PBR textures made with Higgsfield, from a checked prompt and with the result reviewed for consistency.

**Proposed**, everything else here:
- **The model stays in code.** Its size, clear lane and doors already worked, and a generated model would have lost them.
- **Eight grey sheets for both sides:** paint, steel, concrete, canvas, clay, roofing felt, armour paint and earth. The game's own colours tint them, so desert tan and olive green can't drift apart. They are laid on from three sides in metres, in `core/surface.js`.
- **The colour picture came first,** and its height and roughness were made from it, so all three line up.
- **Large soft stains** come from the same pictures, because grain finer than a pixel is lost from the command view.
- **The bay moves while it works (the owner asked for it, 2026-12-25).** Doors open, the crane goes round and there are welding sparks. Parts can now slide as well as turn: `slide: true` in `moving`. The round of a crane is a list of stops, `job`, in the building's own file. `core/crane.js` plays it in the viewer and in the battle.
- **Mechanics work in the bay (the owner's idea, 2026-12-25).** Three for each side, in `core/mechanics.js`. How they look and move is Proposed:
  - They are drawn and nothing else. The match doesn't know them, so nothing about them has to be the same for both players. `ready()` in `core/game/repair.js` only tells the drawing how many seconds are left, so that they can leave in time.
  - They move smoothly on the skeleton of every soldier, on a body of 4,200 triangles, not in frozen poses. That is affordable for three men, and only while the camera is within 140 m of a bay with a vehicle in it.
  - Their movements (`TRADES` in `core/soldier.js`) can be used by any soldier who names them in `dress()`. Other soldiers don't carry them, so nothing about them changed.
  - All three work on the workshop side of the vehicle. The other side would lead them under the crane's load.
  - They touch the vehicle where its side really is: the drawing measures it when the vehicle stops.
  - **Decided by the owner (2026-12-26): somebody always comes out, however short the repair.** All three do now (Proposed). For anything under about 24 seconds they walk out while the vehicle is still driving in, wait beside the lane, and step up when it stops. `soon()` tells the drawing about it. Nobody beside the lane is ever in the way, so they may work until the vehicle leaves.
- **Ground crews work on the airfields (the owner's idea, 2026-12-25).** In `core/crew-airfield.js`, with the people of the repair bay. **Decided by the owner (2026-12-26):** the AC-130 and Tu-95 have loading work of their own, true to what they carry, people may run, and bodies move only as bodies can. The rest is Proposed:
  - Each person follows a short script: walk here, turn, bend and lift, wait. The clock can be run ahead without drawing, so when the camera comes to a plane that has stood there for two minutes, everybody is where he would be by then.
  - What somebody carries is drawn where his two palms are, so hands and load can't come apart.
  - A fighter's shelter is as wide as its plane, so nobody can be inside while it rolls. They come out first and wait between two hangars, 1.1 m or more from any wing. The hall is wide enough to wait in.
  - They stay outside when the doors shut, because the plane would trap them inside at the next take-off. They are gone when the camera has been away.
  - Bays, and the AC-130's crew door, stand open while a plane is loaded. In the battle the AC-130 is drawn in one piece, so its open door is drawn by the crew, over the shut one.
  - `tools/crew-airfield.mjs` flies all four planes in a real match and follows every person ten times a second.
- **A ground crew at the heliports (the owner's idea, 2026-12-25).** In `core/crew-heliport.js`, with the people of the repair bay. Proposed:
  - Two load rockets from a trolley and one brings the fuel hose. Rockets and not missiles, because one person can carry a rocket (10 to 15 kg). A missile weighs about 50 kg.
  - They load the right pod only. A minute isn't long enough to go round the nose as well.
  - Each of them follows a written list of steps, so the same code can run ahead without drawing when the camera arrives in the middle of it.
  - `landing()` in `core/game/ammo.js` tells the drawing how many seconds are left. The match doesn't know the crew.
  - `tools/crew-heliport.mjs` measures them against the helicopter, the blades, the walls, the trolley and each other.
  - A helicopter on a heliport now stands on the concrete. Before, it hung about 10 cm above it.
- **The command centres, barracks and war factories use them too (the owner asked for it, 2026-12-25).** The models are still the ones in code: same size, doors and places to drive. Each material is named in its `unit.js`: brick, cast concrete, roofing felt, sandbag cloth, painted steel. The power plants and supply centres followed on the same day, also asked for by the owner. The heliports, base radars and airfields came last. The hospitals, bunkers, watch towers, machine gun nests, air defence sites, walls and tank traps came after that, so every building either side has now uses them, the research centres included. Only the neutral places are still without.
- **Brick stays brick in battle.** The lighter copies drop single bricks, which left bare mortar. A building's `bed` names the paint of its mortar and its bricks, and the lighter copies use the second for both.
- **Edges were checked on all of them:** large visible edges are rounded by 0.4 cm or more, as real steel and concrete are, and corners stay crisp.
- **Thin sheet roofs need a solid deck under them.** Two sheets back to back cancel out in the lighter battle copy, and the building loses its roof. This happened to the Russian power plant and heliport. A building with stripes that must not smear returns `stripes`.
- **Room to drive:** the bay keeps 20 m open in front and 14 m behind. Without that, the computer built one facing its own command centre and tanks waited there for ever.
- **A unit walled in by a new building can always drive out.** Before, an engineer could get stuck beside a finished building, and the computer stopped building for the rest of the battle.

## Supply trucks that help the army

**The owner asked for it (2026-12-25), and still has to choose what a truck may give.** Everything here is **Proposed**:
- **A truck gives ammunition and repairs, to soldiers and vehicles on the ground.** Aircraft rearm at their bases, as decided. Soldiers aren't healed by it.
- **Both come out of the load it carries, $450.** A full load of ammunition takes 10% of the unit's price, a full repair 20%, the same share as in the repair bay. So one load is about seven tanks rearmed, or not quite four repaired. That money never reaches the supply centre: helping the army is a real choice.
- **Slower than the repair bay:** 160 seconds for a full repair instead of 40, one vehicle at a time, so the bay stays worth its $1,000.
- **Never in a fight:** not until 5 seconds after the last shot or hit. Otherwise a tank beside a truck would never run out or wear down.
- **Before, a truck gave soldiers ammunition for free,** even an empty one, or one that was fetching supplies. Now it needs a load, and one that fetches supplies keeps all of it.
- **Following uses the guard order.** It drives 28 m behind the unit, 48 m in a fight, looks after everyone within 60 m of it, and drives up to whoever needs something once it is quiet. If that unit is lost it goes on with the next.
- **An empty truck stops helping and says so.** Told to follow again, it fetches a load first. It doesn't do that by itself, because the way back is often dangerous.
- **The computer doesn't send trucks with its army.** Tried: one loaded truck behind each attack, and a new one bought to fetch supplies. In 12 battles of Normal against Normal the side that did it won none, lost 3 and drew 9. In 6 of Hard against Hard it won 1, lost 4 and drew 1. Its attacks rarely stand still, so the truck gave almost nothing and was usually lost. Its units do use a truck that happens to stand near them.

In `core/game/aid.js`, tested by `tools/trucks.mjs`. Engineers that repair vehicles are [a job of their own](https://github.com/Fishy-Games/Generals/issues/91).

## The research centre

**Decided by the owner (2026-12-25):** a building for research, with three fence upgrades and three armour upgrades each for vehicles, infantry and aircraft. Engineers will build fences. Watch towers get machine guns first, then rockets.

**Watch tower weapons (proposed):** each tower buys its own, so it belongs to that tower and not to the whole side: `tier` on the building, and `arm` in its queue, like the hangars of an airfield. One turning mount takes the searchlight's place, with the machine gun first and four rocket tubes beside it later. Both fire only while a squad is in the tower, because no gun may work by itself and an empty tower can't shoot (both Decided). Without power they fire half as fast.

**Proposed**, everything else here:
- **An upgrade counts for the whole side,** also for units made later. Armour takes 10%, 20% or 30% off the damage. Vehicles means tanks and every other vehicle together.
- **Research is a real choice, not a cheap extra.** The owner doesn't want it easy (2026-12-25), and between two people it can be worth something else than between two computer players. So battles of the computer against itself don't set these prices. It only researches when its army is large enough to make it worth the money.
- **It comes after the war factory,** so it doesn't change the first minutes of a battle. All prices are in supplies, because oil is needed for tanks.
- **The two look different on purpose.** The American one has a long gas gun that fires into a target tank, the Russian one a steel sphere for test blasts. The halls beside them have the same plan.
- **Three fence levels, each a better fence that you can see (Decided by the owner, 2026-12-25).** Walls start as earth baskets, so nobody has to research anything to build one, and become concrete, concrete with razor wire, and thick walls with steel plates. Walls that stand already change too (Proposed). `FENCES` in `core/game/research.js` names the pieces.
- **Barbed wire (Decided by the owner, 2026-12-26).** It holds soldiers up under fire and stops nothing else, so it never shuts anybody out for good: vehicles roll it flat, engineers cut it, and soldiers go through slowly (all Proposed). It has a coarser shape for the distance with thicker lines and a strip of dark earth, because real wire can't be seen from the command view.
- **Trenches stand on the ground (engineers digging them was decided by the owner, 2026-12-26, how it looks is proposed).** A real dip would need another shape of ground for each battle, in the picture, in the route-finding and for both players alike. Two banks with a floor between them give the same view over the edge. `core/game/trench-view.js` lifts whoever climbs over.

## Textures on units

**Decided by the owner (2026-12-25):** units may have textures too, as buildings do, so that they catch the light nicely. Rule 5 in `AGENTS.md` says how. **Proposed:** the Abrams shows it first, and the others follow when the owner likes it. See [the job](https://github.com/Fishy-Games/Generals/issues/160).

The Abrams has them now (2026-12-26). How is Proposed:
- **The same sheets as the buildings,** so nothing new is downloaded: rough armour coat on the big plates, painted steel, bare steel, and a weave for canvas. Our colours still tint them.
- **`core/coat.js` makes them stronger for vehicles:** more relief, a little shine on clean paint, and steel at worn edges. The buildings are untouched.
- **The lighter copies in battle leave the strong edge wear out.** They merge corners, so a whole plate could count as an edge and turn dark.
- **All the other ground vehicles have them too** (2026-12-26). Armoured ones get the rough coat, trucks and buggies painted steel.
- **Aircraft don't take the armour sheets.** Tried on the Black Hawk and the F-22: hardly a difference on the first, and the second lost its two shades of grey. Smooth skin needs a sheet of its own, with rivets and panel lines.
- **A smooth skin of their own** (`core/skin.js`, on every aircraft): panel lines, rows of rivets, hatches and panels that differ a little in shade and shine. It is drawn in code, so there are no picture files, and it only goes on the paints the aircraft names, so the two greys stay. How strong it is, is **Proposed**.
- **Rubber stays plain** for now. Soldiers need work of their own, because camouflage is another material.

## Damaged, destroyed and half-built

**Decided by the owner (2026-12-25):** start with two examples, the Abrams and the American war factory. The others wait until the owner likes them.

**Proposed**, everything else here:
- **They are made from the finished unit.** `wreck.js` beside `unit.js` cuts holes, bends, burns and adds rubble with the tools in `core/wreck.js`. So a change to the unit also reaches its wreck. What all tracked wrecks share, such as the thrown track, is in `core/wreck-tracked.js`, and for wheels in `core/wreck-wheeled.js`.
- **Within the limits of the unit itself:** the same number of triangles and meshes. `npm run check` measures them, `npm run export` writes each as its own file.
- **In the battle** (asked for by the owner, 2026-12-25): below half its health a unit looks damaged, and goes back to new when it is repaired. A destroyed one leaves its wreck. A building going up is a half-built frame that rises out of the ground in the first third of the time, and a destroyed one falls into its ruin. The frame gets its sheets one by one, bay after bay, the walls before the roof. Units without these versions look as they did before. Nothing about strength or fighting changes.
- **Wrecks stay for a few minutes and then fade away** (**Decided** by the owner, 2026-12-25). It is 3 minutes for every destroyed unit and fallen soldier, and the fading takes 6 seconds. With more than 40 wrecks or 100 fallen soldiers, the oldest go early, so a long battle stays fast. A ruin fades after 30 seconds, because then its ground is free to build on again.
- **No sudden changes** (asked for by the owner, 2026-12-25). One look dissolves into the next in 0.7 seconds, behind smoke and flying pieces, and a falling building throws up dust. This is done in the game (`core/game/fade.js`, `core/game/debris.js`), not in Blender: a building and its ruin are made of different pieces, so there is nothing to bend from one into the other.
- **Ready-made copies.** Making a version takes one to four seconds, which would stop the game. So `npm run looks -- <unit-id>` makes the lighter copies once and keeps them beside the unit, for example `damaged.bin`. The battle fetches them when the first of its kind is on the map. Run it again after changing the unit or its `wreck.js`: `npm run check` fails if they are out of date.

## The first playable battle

**Decided by the owner (2026-12-24):** start on game mechanics, the main menu and the interface. Use Higgsfield for the menu and interface pictures. Make the menu 3D too.

**Proposed**, everything else here:
- **One page, `play.html`.** The menu lies over the live map, so a battle starts without a second loading screen. The web address opens it. The unit viewer is at `index.html#<unit-id>`.
- **What is in:** supplies and oil, power, putting up buildings, making units, capturing oil wells, selling, repairs, a repair bay, medics and a field hospital, machine gun teams that pin soldiers, retreat, a base radar and its drone, an airfield and its planes, a research centre, mobile command posts, supply trucks that follow the army, soldiers in carriers, patrol, circle, guard, select, move, attack, attack-move, hold, stop, groups, sight, fighting, a computer player at three strengths, winning and losing.
- **What is not:** upgrades for single units except the rockets of the rifle squads, first-person control and its sounds. Each is an [issue](https://github.com/Fishy-Games/Generals/issues).
- **Each side starts with** a command centre, $5,000 of supplies and no oil. **Decided by the owner (2026-12-24):** nobody starts with any units. Players place buildings and make units from them. See [the build order](#build-order-and-the-two-kinds-of-money).
- **The computer plays by the same rules** as the player, with the same money. Easy and Normal think more slowly and build less.
- **You lose** when your last building falls.
- **Strengths and speeds** are first guesses, all in `core/game/data.js`. For ranges see [Shots in the air](#shots-in-the-air).
- **Playing with friends:** one makes a game and sends a link. 2 to 4 people, on the same side or against each other. Two people of one army share its base, units and money.
- **The same battle everywhere:** it runs in steps of a tenth of a second from numbers alone, and the same orders always give the same result in every browser: the rules do their sums with `core/exact.js`, and `npm run same` tests it.
- **The small map** is drawn from the real map data, not a generated picture, so it is always right.

**How it is split:** `data.js` (every number), `numbers.js` (their limits), `rules.js`, `nav.js`, `match.js`, `base.js` (money, buildings and making units), `enemy.js` and `river.js` in `core/game/` never use three.js, so they can move to another engine. `army.js`, `effects.js`, `hud.js` and `main.js` draw it and read the player's hands.

**When you change it:** run `npm run paths` after moving anything on Dry River, because the battle uses a saved map of where units can go. `npm run check` fails if it is out of date. It also fights test battles: the same orders must give the same result, nobody may stand inside a building, a base must build and pay for itself, an army must reach every village, trucks and soldiers must reach every cache and well, and a stronger computer must win more often. `node tools/battle.mjs hard normal a` runs one battle by itself.

**Trees and bushes** ([issue 69](https://github.com/Fishy-Games/Generals/issues/69)), in `core/game/woods.js`:

- **Decided by the owner:** soldiers go round all of them. Vehicles drive through bushes. Tanks drive through trees.
- **Proposed: every tree counts as big, every bush as small.** Only the Abrams and the T-90M push trees over. All other vehicles drive round them.
- **A tree that fell is gone for good,** so a tank opens a way for the trucks behind it. A tank takes a small detour before it flattens a wood, up to 4 m for each tree.
- **Trees never shut a place off.** Other vehicles go up to 40 m out of their way for each step between trees. If there is no other way they squeeze through, so nobody gets stuck.
- **A phone has the same trees as a computer,** because they now change where vehicles go. It only has fewer bushes and weeds, which change nothing but the picture.
- **A tree that falls out of sight gives nothing away.** It lies there when one of your units next comes by.

**Houses** ([issue 69](https://github.com/Fishy-Games/Generals/issues/69)), in `core/game/houses.js`:

- **Decided by the owner:** nobody drives through one. Soldiers get in by the front door, a window, or ropes onto the roof. Each of the five has a firing position of his own. Enemy soldiers can storm a house: both sides lose men, and the winner holds it with who is left.
- **Proposed: how much the walls stop,** 70% of a bullet and half of an explosion. Machine guns can't pin soldiers in a house.
- **Proposed: the fight inside.** A man falls every 1.3 seconds. The side with more men left loses one less often, and those who were there first count a quarter more. Five against four win a little over half the time.
- **Proposed: one squad holds a house.** Two of each side can fight for it. Ruins have no rooms left.
- **A squad in a house is still a unit on the map,** seen and shot at like any other, so nobody is ever safe inside.
- **The computer player** goes into a house close by when it is fighting there, and storms one with fewer men in it.

**Known gaps:** houses on the map can't be destroyed. Ropes and the way through a window have no movement of their own yet. Turrets turn, but guns don't tilt in the lighter copies.

## Challenges

In the menu since 2026-12-26, under Play. The three goals come from the team plan. Everything else is Proposed. The rules are in `core/game/challenges.js`, and `tools/challenges.mjs` tests them.

| Challenge | Won when | The enemy |
|---|---|---|
| Hold out for 10 minutes | You still have a building after 10 minutes, or the enemy has none left | Normal, and 7 attack groups on top, from 1:30 to 7:20: 10 tanks and 9 carriers in all. It doesn't pay for them |
| Take every oil well | You hold all 12 at the same moment. The battle goes on when the enemy has no buildings left | Normal |
| Win without tanks | The enemy has no buildings left. You can't make tanks. Everything else is allowed | Normal, with tanks |

- **Lost** when your last building falls, as in every battle. The 10 minutes are a goal, never a time limit.
- **Always a normal battle,** not a Quick one, so a finished challenge means the same for everybody. Only against the computer.
- **The browser remembers** which ones are done. One with test numbers or test tools, or a saved battle that is watched, doesn't count.
- **The attack groups start in front of the enemy base** and drive to your nearest building, without having to find it first. The way takes a little under 2 minutes.
- **Nobody has played them through yet,** so how hard they are is a guess.

## The first battle

A lesson for whoever is new, in the menu since 2026-12-26 under Play (#90). **All of it is Proposed.** The steps are in `core/game/lesson.js`. `tools/lesson.mjs` plays it for both armies with a pupil who does only what the lesson points at.

- **Ten steps, one at a time:** engineers, supply centre, barracks, the right to take oil, a rifle squad, the oil well, a power plant, a war factory, two tanks, the attack.
- **It points at what to click:** an arrow over the card or button, or an arrow and a ring on the ground. Out of view, the arrow shows the way.
- **It looks at the battle, never at a counter.** Whoever loses the engineers is told to buy new ones, and a lesson that is continued later stands where it was.
- **The enemy does nothing by itself.** It has one small camp in reach: a barracks with one squad. Taking the camp ends the lesson.
- **The numbers of a Quick battle,** so nobody waits long. The pupil takes 7 minutes.

## Aircraft and their bases

**Decided by the owner (2026-12-24):**
- **Planes** are strong for a short time. Then they need 5 minutes at base to rearm, which leaves them vulnerable.
- **One plane for each hangar.** An airfield starts with one hangar and grows to four at most. The upgrades cost $1,000, $1,500, $2,000 and, for the hall that takes an AC-130 or Tu-95, $2,500. A player can build several airfields.
- **A plane that is rearming is lost with its airfield.**
- **Helicopters** take off, hover above the heliport, and land once all ammunition is used up. Rearming takes 1 minute.
- **If the heliport is gone,** helicopters can use an airfield, beside it or on the tarmac. No plane can take off or land meanwhile.
- **The runway must be long enough to take off and land on.**

**Proposed:** the runway is 150 m by 26 m, crosses the front of every hangar, and is all there from the first size. The hall takes the place of the fourth hangar, so the most stays four planes. A fighter can turn round on the runway, a giant backs up. Both sides share one ground plan, in `core/base-airfield.js`, so neither can end up with the better airfield.

## Ammunition, rearming and weak zones

In the battle since 2026-12-25. The code is in `core/game/ammo.js` and `core/game/zones.js`, and `tools/ammo.mjs` tests it.

- **Decided:** helicopters land once everything is fired, for 1 minute, and otherwise hover. A helicopter with only its gun left keeps fighting, because the rule says all ammunition.
- **Proposed:** ground units are sent to rearm by the player and don't drive off by themselves. They refill without being asked when they stand near a place that has ammunition.
- **Proposed:** one pad for each heliport, first come first served. A helicopter on the pad counts as a light vehicle, so tanks can hit it.
- **Proposed:** a standing vehicle turns its front to what it fights. Otherwise every fight would need the player to turn tanks by hand.
- **Proposed:** the Javelin and the Kornet both come down on the roof. The real Kornet flies straight. With only the Javelin doing it, Russia's anti-tank team would do less than half the damage from the front. `top` in `data.js` turns it off.
- **Proposed:** engineers can repair a vehicle where it stands, at the bay's price but in 90 seconds against 40. The code is in `core/game/field.js`, and `tools/field.mjs` tests it.
- **Decided:** a hit on the tracks stops a tank until it is repaired. It can still shoot. **Decided (25 December 2026):** a tank shell or a missile on the tracks stops the tank 1 time in 3. Every time made Hard unable to finish battles. **Proposed:** machine guns and cannons never throw a track. Engineers put it back in 15 seconds, free. The code is in `core/game/tracks.js`, and `tools/tracks.mjs` tests it.

## Rockets for rifle squads

In the battle since 2026-12-25. The code is in `core/game/kit.js`, and `tools/rockets.mjs` tests it.

- **Decided by the owner:** the squad leader and one more man carry a launcher, once the player has paid for it. The Rangers use their light launcher, the Motor Riflemen the RPG-7.
- **Decided by the owner: unlocked once at the barracks, then every squad needs its own upgrade.** Otherwise nobody would pick a Javelin team. A new squad always comes without rockets.
- **Proposed: $400 and 20 seconds to unlock, then $250 and 10 seconds for each squad.** A rifle squad with rockets costs $550, a Javelin team $500, and the team hits harder and from more than twice as far away. The test fails if the squad ever becomes the cheaper one. A squad can buy them anywhere on the map, and goes on fighting while it waits.
- **The computer player** gives rockets to about half of its squads.
- **Proposed: two rockets for each launcher.** The numbers had one rocket and a reload of 20 seconds, but with one rocket there is nothing to reload.
- **Proposed: never at soldiers.** The rifles do that better, and a squad has only four rockets.
- **A launcher is never lost while two men live.** Whoever is left picks it up.
- **Drawn only once it is bought:** the soldiers with a launcher are made while the barracks works on the upgrade, so a battle without it gets no heavier. A squad shows launchers only when it has its own.
- **Next:** the other upgrades in the wiki, one at a time. A weapon in `data.js` with `needs` waits for the upgrade of that name.

## Planes, passengers and standing orders

In the battle since 2026-12-25. The code is in `core/game/planes.js`, `cabin.js`, `duty.js` and `lift.js`. `tools/orders.mjs` and `tools/lift.mjs` test it.

- **Decided:** soldiers get in and out of vehicles, planes take off from and land at the airfield, and units can patrol between two points, circle an area or guard something.
- **A plane rolls along lines** laid on the airfield's own plan, `core/base-airfield.js`, so it goes where the paint is. In the air it always moves forward and turns at the rate in `data.js`. It comes home along a circle that touches the line of the runway, which works from any direction.
- **Proposed:** jets fly at 34 m and giants at 46 m. Higher would put them above the camera at the usual zoom.
- **Proposed:** a plane with its doors shut can't be seen or hit. While it rearms the doors stay open and any weapon can hit it.
- **The airfield takes all of its ground at once,** 99 by 151 m, so an upgrade can never be blocked. Both bases have level ground for it.
- **Doors, ramps and landing gear** are drawn from the hinges the models already have, so any new model with hinges works the same way.
- **The computer player** builds an airfield, keeps jets over its base and drives squads to the front in its carriers.
- **Proposed:** the Black Hawk and the Mi-8 carry one squad each and have no weapons yet. They land only on flat, open ground. A squad inside one is lost when it is shot down in the air. The computer player doesn't build them yet.
- **Decided by the owner (2026-12-25):** the Little Bird and the Ka-226T are fast insertion helicopters for one rifle squad or two engineer squads. The enemy's small map and radar vehicles show them only 5 seconds after first picking them up, and units with a clear line and in range can shoot at them straight away.
- **So what is shot at and what is shown are two things** (`core/game/match.js`). `visible` is what units may go for, and it is the same for every unit. `mapped` is the small map and the computer player, 5 seconds late for these two. `shows` is what is drawn: at once within somebody's own sight, and on radar alone when it is mapped.
- **Proposed:** so air defence with a clear line and in missile range fires at once, also at one it only has on radar. Lost and picked up again, the 5 seconds start over.
- **Proposed:** they cost $400 and 400 oil, against $600 and 600 oil for a transport. The first numbers, $700 and no oil, were set against a transport that cost more. The computer player doesn't build them yet.

## Crews that get out

Decided: a ranked driver or pilot can survive the loss of his vehicle, run back and take over another unit, which then gets his bonus. Everything else is proposed.

- **Who:** a crew with at least rank 1. The chance is 50%, and 5% more with each rank above it. The match's own seeded dice decide, so both players and a replay see the same.
- **The man:** one soldier with a pistol and 100 hitpoints. He takes the place of the lost vehicle among the 100 units, so nobody goes over the limit.
- **Taking over:** crewmen take vehicles, pilots take aircraft. Aircraft change pilots on the ground, at an airfield or a heliport. The higher of the two ranks counts, and the hitpoints stay the same share.
- **The computer player** sends him home, and into something there whose crew has a lower rank.
- **Missing:** a rifleman is drawn for him, and a pilot appears on the ground without a parachute.

## Climbing in and out

In the unit viewer since 2026-12-26, for the four helicopters that carry soldiers. The owner asked for it. How it looks, and the times, are Proposed.

- **`core/ways.js` says where,** in plain numbers: the door, the rungs, the floor, the roof, the handhold and the seats. It has no drawing in it, so the battle can use the same places.
- **`core/climb.js` works out the movement from that.** First where each foot goes, step by step, then the body above the feet, then every joint. So any soldier can climb into any vehicle that has a way in, and a new helicopter needs only one entry.
- **Decided by the owner (2026-12-26):** the Ka-226T loads and unloads as fast as the Little Bird, so it uses both its doors.
- **A side door and a bench outside** are worked out from a few places. The ramps of the Bradley and the BMP-3 keep their own way in the battle, `core/game/cabin.js`.
- **Anything harder is written out, move by move** (`way.routes`): where each foot goes, where the pelvis is, how he bends and what his hands hold. The two buggies, the cabs of the Humvee, the HEMTT and the KamAZ, and the two fighters are done this way. `tools/fit-climb.mjs` finds the numbers by trial and error from a rough start, because by hand a leg or an elbow nearly always ends up inside a tube.
- **A written way is tested harder:** hands and feet on their holds, holds that are part of the vehicle, a foot that stays on something, no limb through the vehicle, and under the roof where the roof is an open frame (`way.under`).
- **`npm run check` tests every seat, in and out:** feet that stand don't slide, hands and feet reach, heads stay under the roof, and he ends up on his seat.
- **In the battle** the helicopters have shorter walks of their own (`core/game/army.js`), on the places in `core/ways.js`. The climbing movements are not used there yet.
- **The elbow flips** when a hand is held just under the shoulder, in line with where the elbow points. A written way has to take another hold there. `npm run check` catches it as an arm spinning.
- **A jet's ladder** is its own small piece (`core/boarding-ladder.js`), put there when the pilot boards, so neither jet's model changes. Both cockpits sit at the same height and place, so one route does for both.
- **Not yet:** tank hatches. The lids are drawn shut, and there is no opening under them.

## Bodies that move like bodies

**Decided by the owner (2026-12-26):** people in the game move as real bodies do. Arms and legs never spin backwards, and crews may run when there is reason to.

- **`core/joints.js` holds how far each joint goes,** taken from measurements of healthy adults. The sources are named in the file.
- **`core/soldier.js` keeps every movement inside those limits.** An elbow moves aside before a forearm twists too far, and a heel leaves the ground when the ankle can bend no further. A hand that can't be turned that way gives way.
- **`tools/joints.mjs` checks every movement of every person 30 times a second,** climbing into helicopters included. It is part of `npm run check`. It reports a joint that goes too far, a knee that bends the wrong way, and a limb that turns faster than a fast runner's.
- **A rocket launcher is drawn over the shoulder by its sling.** The old movement put the hand in the middle of the back, where nobody can reach.
- **Not simulated:** weight and balance. The poses are worked out from the feet up and then checked. There are no falling rag dolls.

## Shots in the air

In the battle since 2026-12-25. The code is in `core/game/ballistics.js`, and `tools/shots.mjs` tests it.

- **Decided:** units can fire at a target that is out of range, and you see the shots drop short. Distances are partly realistic and suit the game. A player who only clicks an enemy no longer gets a unit that drives closer and fights by itself.
- **An order to attack means "fire from here".** Only planes fly to their target. **Decided by the owner (2026-12-26):** when something is in the way, or nobody sees the target, the unit moves until it has a clear line. **Proposed:** a unit on hold stays where it is, and one that finds no way after five tries gives up. The code is in `core/game/chase.js`.
- **Decided by the owner (2026-12-26): a building can only be fired at while somebody on that side sees it,** such as a scout, a watch tower or the spy drone. A building that was found once stays on the map, but that isn't enough. The computer player follows the same rule. **Proposed:** walls are left out, because units have to shoot their way through them. `tools/sight.mjs` tests this.
- **Decided by the owner (2026-12-26): selling a building takes time** and gives some of the money back. **Proposed:** 10 seconds (`money/selling` in `data.js`), half the price, paid at the end, and nothing if the building falls first. The sale can be stopped.
- **Decided by the owner (2026-12-26): real military formations,** for soldiers, vehicles and aircraft. **Proposed:** which ones: line, column, wedge, staggered column, vee, echelon left and right, diamond, herringbone and all-round for the ground, finger four and vic for aircraft. Units form up a little way on from where they start, share one route, and those in front wait for those behind. On open ground they stay within a few metres of their place. Roads, rocks and trees still pull them apart, and they close up again after it. Trucks, medics, snipers and air defence go inside or behind. Spread out doubles the room, so one shell hits fewer. Planes fly behind a leader and only leave him to attack. The computer player doesn't use formations. The code is in `core/game/formation.js`, the picker in `core/game/shapes.js`.
- **Decided by the owner (2026-12-26): spectators.** Built so far: watching two computer players, with or without fog and through the eyes of either side, a camera that follows a unit, a scoreboard, and a feed of who destroyed what. **Proposed:** the feed keeps six lines for 25 seconds, and a press on a line goes there. What is drawn is a copy of the battle that only looks, so a spectator can't change it: `tools/watching.mjs` proves that. Watching two real players, their latency and their flags come later. The code is in `core/game/watching.js`.
- **Decided by the owner (2026-12-26): battle groups.** A player makes groups, each on its own number, and a unit can be in several. In a team each player's groups are their own: they live on that player's screen and the battle never hears of them. **Proposed:** each group has a button with its picture, size and health. Press it to select, again to go there, and hold it to save other units or, with the same ones, to remove it. Shift and a number adds to a group. The code is in `core/game/teams.js`.
- **Decided by the owner (2026-12-26): orders can wait.** With Shift, or More orders on a touch screen, a unit finishes one order before it starts the next. A patrol can have more than two stops, and a group can move in formation. **Proposed:** at most 20 orders wait and 12 stops make a patrol. A patrol, circle, guard or gathering never finishes, so what comes after it starts at once. In a formation the group goes at the speed of its slowest unit. Free, the way groups moved before, stays the standard. The code is in `core/game/queue.js` and `core/game/formation.js`, and `tools/queue.mjs` tests it.
- **Moving and fighting at once:** attack-move still travels and stops to fight, and so do patrol, circle and guard. A unit without an order fires only at what is in range.
- **A shot's velocity is close to the real one, but its drop is far stronger.** The game's ranges are shorter than real ones, so real gravity would show no curve at all. The pull is worked out from each weapon's range and velocity, so a new range in the tuning panel changes the curve by itself.
- **Missiles** steer, and can fly 1.35 times their range after a target that moves off. **Bombs** fall with real gravity.
- **Proposed:** at the end of its range a shot hits 85% as often as up close (`hit/far` in `data.js`).
- **Proposed ranges,** the same for both sides:

| Weapon | Real, published | In the game | Before |
|---|---|---|---|
| Rifle | 500 m, [M4](https://www.armystudyguide.com/content/army_board_study_guide_topics/m4/m4-carbine.shtml) | 150 m | 120 m |
| Machine gun | 1,000 m, [M249](https://www.trngcmd.marines.mil/Portals/207/Docs/TBS/B3M4138%20M249%20Light%20Machine%20Gun.pdf) | 210 m | 180 to 200 m |
| 25 and 30 mm cannon | 2,200 m, [M242, high explosive](https://en.wikipedia.org/wiki/M242_Bushmaster). 4,000 m, [2A72](https://www.army-technology.com/?p=12132) | 300 m | 250 m |
| Tank gun | 3,000 m, [M256](https://inetres.com/gp/military/cv/weapon/M256.html) | 360 m | 350 m |
| Missiles on the Bradley and BMP-3 | 3,750 m, [TOW](https://www.globalsecurity.org/military/library/policy/army/accp/in0543/ch4.htm) | 350 m | 320 m |
| Javelin and Kornet teams | 2,500 m, [Javelin](https://www.mca-marines.org/wp-content/uploads/TDG-Weapons-Guide.pdf). 5,500 m, [Kornet](https://esp.fsvts.gov.ru/catalog/964.en.html) | 370 m | 360 m |
| Helicopter missiles | 8,000 m, [Hellfire](https://www.scribd.com/document/466728120/MCCC-US-Wp3) | 420 m | 400 m |

- **Sight goes as far as a unit's own weapons reach,** and no further than before. At 400 m, defenders saw attackers so early that battles between two computer players often didn't end.
- **Longer ranges were tried and dropped.** With missiles at 390 to 480 m, whoever defended nearly always held, and battles between two computer players stopped ending. With these ranges Hard beats Normal in 8 of 10 battles and Normal beats Easy in 9 of 10. The rest were undecided after 40 minutes. Before, both won all 10.
- **The computer player** moves up when it is hit from further away than it can reach, by giving an order as a person would.
- **Rockets don't steer.** They fly and drop like a shell. Only rifle squads fire them so far. See [Rockets for rifle squads](#rockets-for-rifle-squads).
- **Not yet:** blasts that hurt what stands beside the target, and firing at a place instead of a unit.

## Flame, heat, vapour and flares

In the battle since 2026-12-25. The code is in `core/game/heat.js`, and `tools/heat.mjs` tests it. All of it is Proposed, and all of it is only for show: it never changes a battle.

- **Afterburner:** a jet burns at take-off, in the climb, and while it fights another aircraft. In quiet flight its nozzles only glow.
- **Hot air** bends what is behind it, at every engine that runs, up to 100 m from the camera. The computer version only: a phone would have to draw the picture twice.
- **Vapour:** white lines from a jet's wing tips and mist over its wings, in tight turns only. They are never thinner than about a pixel, so the command view shows them.
- **The Tu-95 smokes** at take-off, as the real one does.
- **Flares** go out once for each missile, about 1.3 seconds before it arrives. They don't draw it away: [a helicopter's rules](assets/russia/ka-52/RULES.md) propose that a flare fools one missile, and that would change the balance.
- **Cost:** flame and hot air are worked out new for each picture, so nothing piles up. With 12 jets and 28 helicopters in view it takes under 1 ms of a frame, and 5 draw calls at most, however many aircraft there are.
- **A new aircraft** needs one line in `HOT`: where its exhausts are.

## The lists in the unit viewer

**Asked for by the owner (2026-12-26):** the viewer shows buildings too, and the new animations.

- **Two buttons, Units and Buildings,** each with its own list. Before, all of them stood in one long list. Units are grouped by army and by soldiers, vehicles and aircraft.
- **Names and kinds come from `LABELS` in `assets/index.js`,** which `npm run sources` writes. So the lists never need anybody to edit them.
- **Choosing "Repairing" moves the camera** to the side where the mechanics work.
- **A link can start an animation:** `index.html?unit=ka-226t&play=soldiers get in`. `play` is any choice from the menus, or `first person`.

## Sound in the battle

Since 2026-12-26, heard from the command view. **Proposed**, everything here except what "Sound" in `AGENTS.md` decides:

- **`core/game/noises.js` chooses, `core/game/sound.js` plays.** The rules of the battle load neither, so a battle runs the same with sound or without.
- **What isn't drawn isn't heard.** A shot out of the dark is heard where it lands, never where it came from.
- **Distance counts from the camera,** so zooming out makes everything quieter. A tank gun carries further than a rifle, and far sounds are duller.
- **A limit on how many:** 24 sounds and 8 engines at one time, 12 and 5 on a phone. All vehicles of one kind share one engine sound. A louder sound replaces the quietest.
- **Fetched when first needed,** after the first click. The first shot of each kind can be missed while it loads.
- **The setting** is Off, Low, Normal or High. **Credits** are behind a button beside it.
- **Not yet:** music, spoken answers, fires, flares, wind, turrets, and everything heard in first person.

## Hands in first person

In the unit viewer since 2026-12-25. The owner asked for shooting, reloading and aiming down sights to be animated. How they look is Proposed.

- **`core/soldier.js` has the movements, `core/first-person.js` uses them.** The second file picks the movement, moves the eye to the sights, and adds the flash, the empty cases and the kick. It knows no keys and no screen, so the battle can use it as it is.
- **The hands have fingers now.** The left hand opens, closes round the magazine and closes round the handguard again. The right hand has a trigger finger. That added 5 bones to every soldier, 26 in all.
- **How a weapon works is written beside its drawing:** `rifle.works` in `core/kit-usa.js` and `core/kit-russia.js`. It says how it is reloaded, where its magazine, bolt and handle are, what cases it throws and which sounds it has. A weapon without it keeps the older, simpler reload.
- **The rifle comes up in front of the face to reload,** as soldiers are taught, and the view dips towards it. Otherwise the player would see nothing of it.
- **It turns with the view:** the upper body leans, so the sights always point where the player looks.
- **Sounds:** the viewer plays each weapon's own shot, magazine and bolt from the soundboard, at the right moment. The best one there is used.
- **Not yet:** machine guns, sniper rifles and rockets, walking while doing it, and any of it in a battle.

## One set of numbers

**Decided by the owner (2026-12-24):** a wiki to read beside the game and in it, a tuning panel for every unit's numbers and keys, and one shared source for all of them.

- **`core/game/data.js` holds every number,** one set for each unit, also for units that aren't in the battle yet. The battle, `wiki.html` and `tune.html` read that file. Before, the Abrams and T-90M shared one set.
- **Test numbers stay in the browser** that made them, until someone presses "Save for everyone". That opens a request on GitHub, and `.github/workflows/tuning.yml` puts the numbers on a branch. It answers only people who can already change the game.
- **A match between two people must ignore test numbers.** Nothing enforces that yet, because there is no such match.
- **Test fights** in the panel use the battle's own rules on an open field, so they leave out hills, roads and sight.
- **Where a unit's `RULES.md` and `data.js` differ,** the battle uses `data.js`. The wiki shows both.

## IR lasers, strobes and chem lites

Stage 2 of night ops (#229). The owner decided that soldiers have IR lasers and chem lites, that there are IR strobes to tell your own side from the enemy, and that only night vision shows them. Places, sizes and timing are Proposed.

- **`core/game/ir-marks.js` makes the list, `core/map/river/vision.js` draws it** in the night vision pass. By eye and in thermal there is nothing to see. Both files load with the first night battle.
- **Only what the player can see is marked,** so a mark never gives away a hidden enemy.
- **Lasers:** one from each soldier's rifle to the unit his squad has as target, while he stands or lies still.
- **Strobes:** your own side only. One to a squad, on the leader's helmet, and one on each vehicle and aircraft. 0.25 seconds every 1.2.
- **Chem lites:** every soldier of both sides, high on the back of the left shoulder.
- **Not yet:** none on the models themselves, and none on soldiers who ride on or board a vehicle.
