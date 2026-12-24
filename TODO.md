# To do

Everything needed to pick up a job and finish it to the same standard as the rest of the game.

- [AGENTS.md](AGENTS.md) is the master ruleset and always wins. This file only lists the work and how to do it.
- **Decided** means the owner asked for it. **Proposed** is a suggestion.
- See what exists in the [unit viewer](https://fishy-games.github.io/Generals/index.html#m1a2-abrams), and pieces to reuse in [CATALOGUE.md](CATALOGUE.md).

## Pick up a job in five steps

1. **Choose** a job below marked **Free**. Start near the top of its table.
2. **Claim it** before you start: open a draft pull request called `Claim: <name>`, or tell the owner. One person or AI works on a job at a time. A claim with no work for 3 days is free again (Proposed).
3. **Build it** on your own branch, `unit/<id>`. No write access to the repo? Fork it and open the pull request from your fork.
4. **Check it** with the list under "Finished means".
5. **Open one pull request** with the pictures in it. The owner approves the look and merges, or says who may. Grasshopper may merge his own (owner, 2026-12-24).

### Paste this into your AI to start

> Clone https://github.com/Fishy-Games/Generals and read AGENTS.md and TODO.md in full. I want to build **NAME** from TODO.md, for **USA / Russia / both**. First check that it is marked Free and that no open pull request claims it. Study the example units TODO.md points to, their code and their pictures. Then build it to that standard, following every rule. Look at your own renders after each stage and fix what looks weak. Finish everything under "Finished means" before you open the pull request, and tell me honestly what is untested or still weak.

## Set up

You need Node 20 or newer.

    npm install
    npx playwright install chromium
    npm start                      # then open http://localhost:8080/#<id>
    npm run shot -- <id>           # standard pictures, saved in the unit's folder
    npm run shot -- <id> hero      # just one picture
    npm run check                  # every rule a program can check
    npm run export -- <id>         # game engine file

Without a graphics card a full set of pictures takes 4 to 10 minutes. For quick looks, use `OUT=/tmp/x SIZE=960x540 npm run shot -- <id> hero`.

## Buildings

Both sides get every building, as two different designs: the USA modern, prefabricated and desert tan; Russia heavy, concrete and steel, olive green. Never one building painted twice. Ids are `usa-<name>` and `russia-<name>`.

| # | Building | What it does | What to show | State | Who |
|---|---|---|---|---|---|
| 0 | Command centre | You start with it. Makes engineers | | Decided | **Done** |
| 1 | Power plant | Powers the base | Generators or turbines, exhaust stacks, transformers, fuel tanks, cooling fans that turn, cables, fence. Service door opens | Decided | **Done** |
| 2 | Barracks | Makes soldiers | Accommodation block or hardened huts, wide door, kit racks and lockers inside, training or parade corner, flag | Decided | **Done** |
| 3 | War factory | Makes tanks and other vehicles | Vehicle hall with a door at least 5.5 m wide and 5 m high, crane, tools, tracks and wheels, ramp. An Abrams (3.66 m wide) must fit through | Decided | **Done** |
| 4 | Supply centre | Supplies are brought here to be spent | Warehouse, loading dock, pallets and containers, forklift, a clear truck bay, a marked spot for a Chinook to land | Decided | **Done** |
| 5 | Heliport | Makes, rearms and repairs helicopters | Landing pad with markings, big enough for the Chinook and the Mi-26 (32 m rotor, 40 m long), hangar, fuel and weapon carts, windsock, lights | Decided | **Done** |
| 6 | Airfield | Makes, keeps, rearms and repairs planes. Starts with 1 hangar and grows to 4, then a big hall for the AC-130 or Tu-95 | Five sizes, each with its own upgrade. The owner's prices: $1,000, $1,500, $2,000, $2,500 | Decided | **Done** |
| 7 | Air defence site | Only hits aircraft | USA: Patriot launcher and radar. Russia: S-400 type launcher and radar (Proposed). Launcher turns and raises, radar turns. Real sizes needed | Decided | **Done** |
| 8 | Hospital | Heals soldiers, refills squads that lost men | Field hospital: tents or containers, stretchers, beds inside, ambulance bay, generator. Badge is a white cross on green, never a red cross, which is legally protected | Decided | **Done** |
| 9 | Watch tower | Sees far, warns of attacks | Tall tower, ladder or stairs, covered platform, searchlight that turns, sandbags, room for 2 soldiers | Decided | **Done** |
| 10 | Walls, sandbags, gates | Pieces that join up | One set for each side: straight, corner, end, gate that opens, sandbag line. Pieces 4 m long that meet with no gap. Ask the owner how to list them before starting | Decided | **Done** |
| 11 | Bunker | One squad goes inside and shoots out | Low concrete or earth-filled bunker, firing slits on 3 sides, rear door, real inside with room for 5 | Decided | **Done** |
| 12 | Machine gun nest | .50 calibre gun behind sandbags | USA: M2 on a tripod. Russia: Kord (Proposed). Gun turns and tips, ammunition boxes, camouflage net, space for the gunner | Decided | **Done** |
| 13 | Repair bay | Repairs vehicles | Open bay or gantry a tank can drive into, crane, tool racks, welding gear, spare tracks and wheels | Decided | **Done** |
| 14 | Tank traps | Stop vehicles, let soldiers through | Steel hedgehogs and concrete teeth. Gaps of about 1.2 m | Decided | **Done** |
| 15 | Base radar | Lets the player send up a spy drone. That is all it does | Big turning aerial on a mast or trailer, control cabin, drone aerials, cables | Decided | **Done** |

All buildings are built. The next job for them is the battle: see [What the battle still needs](#what-the-battle-still-needs).

**No gun turrets for now (Decided).** Nothing fixed in a base stops a tank: players defend with tanks and anti-tank teams. Matches should not last for hours, so bases must stay possible to break (Decided).

A squad in a bunker can't be pinned down (Proposed).

### How a building is made

In code, or from a model file that follows "Buildings from model files" in AGENTS.md. Everything below applies to both, except that a model file need not use the shared pieces in `core/base.js`.

Copy the way `assets/usa/usa-command-centre` and `assets/russia/russia-command-centre` are made. They are the standard.

- `meta.kind` is `'building'`. At most 220,000 triangles and 24 different meshes; aim for 150,000 or less.
- `meta.size` is `{hull: length, width}`, your own design size. `contact` is half its length and half its width: grass is cleared inside it. `view.close` is how near the camera comes, about 1.3 times the length.
- A building that grows has `states`, one for each size, `stands` for the planes it keeps, and `framing`, which tells the viewer where to stand and look at each size. `core/base-airfield.js` is the example.
- `build()` returns `{root, spawn, moving, radars}`. No `eye` and no `muzzle`: nobody climbs into a building.
- `spawn` is an empty object on the ground in front of the main door, facing +x, with 8 m clear ahead. New units come out there. Every building needs one, even if nothing is made in it.
- `moving` lists every hinged part: `{node, name, axis, limits, moves: {doors: [[0,0],[1,90]]}}`. `doors` opens it, from 0 to 1. `core/jet.js` explains it.
- `radars` lists anything that turns all the time: `{node, name, axis, speed}`. Fans count too.
- The front faces +x. The slab goes at least 0.5 m into the ground, because the ground isn't quite flat.
- Human scale: doors 2.1 m, steps 0.18 m, railings 1.1 m. Behind an open door there is a real room for a few metres.
- Use the shared pieces in `core/base.js` first: walls, doors, windows, stairs, railings, sandbags, blast walls, aerials, dishes, generators, crates, lights and more. Add new shared pieces there.
- **Original design.** Start from real military buildings. Never copy or resemble a building from Command & Conquer or any other game.
- It must be easy to tell from every other building in the command view, by its shape alone.

## Vehicles and aircraft

| Unit | Side | Kind | What it is for | Example to copy | State | Who |
|---|---|---|---|---|---|---|
| Spy drone, MQ-9 Reaper | USA | aircraft | Circles a spot the player picks and clears the fog of war below it | F-22 | Decided | **Done** |
| Spy drone, Orion | Russia | aircraft | The same | F-22 | Decided | **Done** |
| Supply truck, HEMTT | USA | vehicle | Carries supplies to the supply centre | Pantsir (wheels, cab) | Truck Decided, type Proposed | **Done** |
| Supply truck, KamAZ | Russia | vehicle | The same | Pantsir | Truck Decided, type Proposed | **Done** |
| Mobile command post | Both | vehicle | Made at the war factory. Unpacks once into a command centre | Supply trucks (cab, chassis) | Unit Decided, type Proposed | **Done** |
| Desert buggy, modern DPV | USA | vehicle | Fast scout with machine guns | Stryker SHORAD | Decided | **Done** |
| Desert buggy, Chaborz M-3 | Russia | vehicle | Fast scout with a grenade launcher at the back | Stryker SHORAD | Decided | **Done** |
| Medical Humvee, M997 | USA | vehicle | Healing point that moves | Stryker SHORAD | Decided, type Proposed | Free |
| BMM-80 ambulance | Russia | vehicle | The same | Stryker SHORAD | Proposed | Free |
| CH-47 Chinook | USA | aircraft | Carries supplies, and light vehicles slung underneath | Black Hawk | Decided | **Done** |
| Mi-26 | Russia | aircraft | The same | Black Hawk | Decided | **Done** |
| Mi-8/17 | Russia | aircraft | Carries a squad | Black Hawk | Decided | **Done** |
| Su-57 | Russia | aircraft | Fighter jet | F-22 | Decided | **Done** |
| AC-130 | USA | aircraft | Circles and fires down | Chinook (big fuselage), Reaper (propeller) | Decided | **Done** |
| Tu-95 | Russia | aircraft | Bombing passes | Mi-26 (big fuselage), Orion (propeller) | Decided | **Done** |

### How a vehicle or aircraft is made

- Real published sizes, within 3%, and at least two full source addresses. Say where sources disagree.
- Colours come from `core/parts.js`: USA ground vehicles `PAINT.usa`, USA helicopters `PAINT.usaAir` (black), USA jets `PAINT.usaJet` (grey), Russia `PAINT.russia`.
- **Wheels and tracks:** `RunningGear` in `core/running.js`. All wheels share one shape. Front axles take `{steer: degrees}`. Leave the tracks out for a wheeled vehicle.
- **Troop carriers** set `meta.carries`, return `exit` (where soldiers step out) and have doors that open, with real seats inside. Copy the Bradley.
- **Unarmed vehicles** still return `eye` at the driver's seat, and `muzzle` just ahead of it, facing +x.
- **Helicopters** return `rotors`, **jets and drones** an empty `rotors` list and `moving`. Both need `body` and `glazing`.
- In first person there is real hardware in front of the player and a clear view.

If a new kind of thing needs a change in `core/` or `tools/`, make the smallest one, say so in the pull request, and never loosen a check.

## What the battle still needs

The battle is in `core/game/`, built by Grasshopper. **Tell him before you start one of these,** because they change the same files. Their numbers are ready in `core/game/data.js`, where they are marked as not in the battle. Ammunition, rearming and weak zones are done: `core/game/ammo.js` and `core/game/zones.js`.

| Job | Rule | State | Who |
|---|---|---|---|
| Helicopters rearm at an airfield | When no heliport is left, beside it or on the tarmac. No plane can take off or land meanwhile. Needs airfields in the battle | Decided | Claimed: Claude, 2026-12-25 |
| A hit on the tracks stops a tank | Until engineers repair it. Engineers can't repair vehicles yet | Proposed | Free |
| Planes and airfields | One plane for each hangar, 5 minutes to rearm. Lost with the airfield while rearming | Decided | Claimed: Claude, 2026-12-25 |
| Level ground for an airfield | It covers 98 by 150 m, far more than any other building. Dry River needs places that big near each base | Proposed | Claimed: Claude, 2026-12-25 |
| Patrol, circle and guard orders | Between two points, round an area, or guarding a place or a unit | Decided | Claimed: Claude, 2026-12-25 |
| Machine gun teams pin soldiers | Free 1 second after the fire stops | Decided | Free |
| Carriers and transport helicopters carry soldiers | Bradley and BMP-3 take 6 | Decided | Claimed: Claude, 2026-12-25 |
| Base radar and spy drone | Pick a place and see what is there for a minute | Decided | **Done** |
| Build range and mobile command post | 220 m round a command centre. The post unpacks once into another | Decided, number Proposed | **Done** |
| A mobile command post that unfolds | Today the truck goes and the building rises in its place | Proposed | Free |
| The other units and buildings | Medics, snipers, scouts, bunkers, hospital and the rest | Decided | Free |
| Repair bay | Vehicles drive in to be repaired and rearmed. The computer uses it too | Decided | **Done** |
| Moving cranes and welding sparks in the repair bay | While a vehicle is inside | Proposed | Free |
| First-person control | Scroll into a selected unit | Decided | Free |
| Two players | 1v1. It must ignore test numbers from the tuning panel | Decided | Free |

**Changing a number** needs no code: use the [tuning panel](https://fishy-games.github.io/Generals/tune.html). Every unit and building must have its line in `core/game/data.js`, and `npm run check` fails without it.

## On the map, not in a base

| Item | What to show | State | Who |
|---|---|---|---|
| Supply point | Pallets, crates and containers under netting, with room for a truck beside it | Decided | **Done** |
| Oil derrick | Pump jack that nods, wellhead, pipes, small tank, and a flagpole showing who holds it | Decided | **Done** |

They belong to nobody at the start, so one design does for both sides. Both are built. Their side is `neutral`.

## Money and the map

| Rule | Value | State |
|---|---|---|
| Supply points | Fixed places that matter: villages, the bridge, the red rock. This replaces random places (owner, 2026-12-24) | Decided |
| First supply point | One at each player's base, so supplies come in straight away | Decided |
| First oil derrick | One at each player's base too (owner, 2026-12-24). It has to be captured like the rest (owner, 2026-12-25) | Decided |
| Two kinds of money | Supplies from the caches, oil from the derricks (owner, 2026-12-25) | Decided |
| What needs oil | Tanks, vehicles and helicopters, on top of supplies. Buildings, soldiers and trucks need supplies only | Proposed |
| Fair start | The places are matched for both sides, so neither has a shorter drive | Proposed |
| Oil derricks | Fixed places that matter, such as the hilltops (owner, 2026-12-24) | Decided |
| Finding them | Shown on the small map from the start, because the places never change. Before, players had to explore to find them. Who holds one shows as last seen | Proposed |
| Who captures them | Army Rangers, once their paid "capture point" upgrade is bought | Decided |
| Russia | Motor Riflemen, with the same upgrade | Proposed |
| Time to capture | 1 minute | Decided |
| Reward | A sum of oil at once, then 200 oil again and again while it is held | Decided |
| How much at once, and how often the $200 comes | $500, then every 20 seconds | Proposed |
| Prices and building times | In `core/game/data.js`, all first guesses | Proposed |
| If the squad is pinned, killed or leaves | The minute starts again | Proposed |
| Taking one back | The enemy captures it the same way | Proposed |

## Rules file for each job

Every unit and building has its own `RULES.md`, in plain words with no code. Copy the layout of the nearest example. Mark a value **Decided** only if the owner said it: this file and AGENTS.md show what he has decided. Everything you make up is **Proposed**. Never turn a proposal into a decision.

## Don't

- Change `core/parts.js` or `core/world.js` unless there is no other way. Any change there makes every unit's pictures out of date.
- Change light, sky, camera or colours of the scene to flatter a unit.
- Edit AGENTS.md, or another person's unit.
- Use downloaded models, textures, photos or sounds, `Math.random`, or any new library. The exceptions are in AGENTS.md: "Buildings from model files", and for the map "Generated props" and "Free map assets".
- Use names, logos, designs or sounds from any other game.
- Put keys, tokens or passwords in the repo. It is public.

## Finished means

- [ ] `npm run check` passes for every unit, not just yours
- [ ] `npm run export -- <id>` works. Don't commit what it makes
- [ ] All standard pictures are taken and committed, and you have looked at each one
- [ ] Seen from the front, sides, back, above and close up: nothing floats, flickers, overlaps or shows a gap
- [ ] Every moving part was moved, and cuts through nothing
- [ ] Put beside the example's pictures, it looks just as real
- [ ] Clear in the command view: what it is, and whose
- [ ] The live viewer opens it at phone size with no errors, and every menu choice works
- [ ] `RULES.md` written, `meta.known` lists every shortcut
- [ ] Added to `assets/index.js`, to the tables in `README.md`, and marked **Done** here
- [ ] Its numbers are in `core/game/data.js`, so the wiki and the tuning panel have them. Then `npm run sources`
- [ ] One pull request, short, in plain words, with pictures: what you tested, what you didn't, what is still weak

## Later, for everything together

Half-built and wrecked looks for buildings, lighter versions for big battles, and the Godot import. Don't start these for a single unit.
