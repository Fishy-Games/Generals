# AC-130 Ghostrider: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to the AC-130.

**Status:** waiting for approval. In the viewer the propellers turn, and the crew door and ramp open. The guns, landing gear, flaps and control surfaces move too, but the viewer's menu has no entry for them yet. The battle has it: it rolls out, takes off, patrols, fights, lands and rearms. Flying it in first person comes later.

## Unit

| Rule | Value | State |
|---|---|---|
| In the game | Yes, as the USA's giant plane | Decided |
| Colour | Grey, like the real gunship | Decided |
| Role | Circles over a target and fires down at it | Decided |
| Taking control | Select it, then scroll in to the cockpit. Scroll out to leave | Decided |
| Members | 1 aircraft, no squad | Proposed |
| Most at once | 1 for each big hangar | Proposed |
| First-person view | From the left-hand pilot's seat, over the instruments (works in the viewer) | Proposed |
| Mouse | Aims the selected gun. A marker shows where the shell will land | Proposed |
| W and S | Widen and tighten the circle | Proposed |
| A and D | Move the circle left and right | Proposed |
| Left click | Fire the selected weapon | Proposed |
| Right click | Zoom in with the camera under the nose | Proposed |
| 1, 2 and 3 | 105 mm howitzer, 30 mm cannon, small bombs | Proposed |

## Where it is based

| Item | Value | State |
|---|---|---|
| Home | The big hangar, the last airfield upgrade. It fits nowhere else and belongs to that one hangar | Decided |
| Rearming and refuelling | 5 minutes in its hangar before it can fly again | Decided |
| Airfield destroyed | If it is rearming or refuelling there, it is destroyed with it | Decided |
| Orders from the command view | Move, attack, patrol between two points, circle an area, guard a place or a unit, return | Decided |
| Time in the air | 5 minutes, then it flies home by itself | Proposed |

## Weapons

Both guns point out of the left side, so it always circles to the left. It can't hit anything on its right.

| Weapon | Carried | Good against | State |
|---|---|---|---|
| 105 mm howitzer, behind the left wheels | 60 shells | Tanks, vehicles, buildings and groups of soldiers | Proposed |
| 30 mm cannon, ahead of the left wheels | 500 rounds | Soldiers and light vehicles. Weak against tanks | Proposed |
| Small bombs, four under each wing | 8 | One hard target each: a tank, a bunker, an air defence site | Proposed |
| Against aircraft | None | | Proposed |

| Reloading | How | State |
|---|---|---|
| 105 mm howitzer | By hand. One gunner takes a shell from the rack on the right wall, a second rams it in and shuts the breech. 6 seconds a shell | Proposed |
| 30 mm cannon | A chute feeds it from the box beside it. No reload in the air | Proposed |
| Small bombs | By the ground crew at the airfield | Proposed |
| Everything on board | At the airfield only, 5 minutes | Decided |

The current AC-130J really has these two guns and up to eight weapons under its wings. The missiles it can launch from the ramp are left out.

## Values to test

| Item | Value | State |
|---|---|---|
| Price | $4,000, 90 seconds to make | Proposed |
| Hitpoints | 900, three times a fighter | Proposed |
| Speed | 70 m/s. Slower than the slowest fighter | Proposed |
| Height above ground | 46 m in the battle, low enough to be seen from the command view | Proposed |
| Size of the circle | 250 to 450 m from the target | Proposed |
| Range | 600 m for the howitzer, 500 m for the cannon, 900 m for the bombs | Proposed |
| Strong against | Everything on the ground that can't shoot upwards | Proposed |
| Weak against | Fighters, anti-air units and air defence sites. It can't shoot back at aircraft | Proposed |
| Flares | Throws them against the first two missiles, then has none left | Proposed |

The Tu-95 costs the same. It strikes once along a line; the AC-130 stays and picks its targets.

## Weak zones

| Zone | Damage | Why | State |
|---|---|---|---|
| Engines | 1.5 times | Four of them, and hot. It flies on with two, at half speed | Proposed |
| Fuel tanks under the wings | 1.5 times | Between the engines, full of fuel | Proposed |
| Right side | 1.3 times | No gun looks that way, and the shells are stored there | Proposed |
| Body | 0.9 times | Armour round the crew and the guns | Proposed |
| On the ground | 2 times | Too big to hide. Any weapon can hit it | Proposed |

## When it is destroyed

The shared rules apply (Decided): the camera returns to the command view, and the player selects another unit. Proposed: it loses a wing and falls in a wide spiral, and the wreck damages what it lands on.

## Moving parts

Left and right parts end in `_left` and `_right`.

| Part | How it moves |
|---|---|
| `propeller_1` to `propeller_4` | Turn clockwise seen from behind, all four the same way. Numbered from the left wing tip |
| `gun_105_mount`, `gun_30_mount` | Turn up to 12 degrees each way |
| `gun_105`, `gun_30` | Tip 32 degrees down and 6 up. Shots leave from `muzzle_105` and `muzzle_30` |
| `camera_nose`, `camera_side` | Turn to look at the target |
| `bomb_1` to `bomb_8` | Hide each one as it is dropped. Odd numbers are on the right |
| `aileron`, `elevator`, `rudder` | Back edges of the wing and tail, up to 30 degrees |
| `flap_inner`, `flap_outer` | Droop up to 35 degrees for landing |
| `main_gear` | Lifts both wheels on its side straight up into the bulge |
| `nose_gear` | Folds forwards |
| `main_door_outer`, `main_door_inner`, `nose_door` | Shut after the wheels are in |
| `ramp`, `cargo_door` | The ramp drops to the ground, the door above it swings up inside |
| `crew_door` | Folds down on the left, with steps on its inner side |

The exported `.json` lists every hinge with its axis, its limits in degrees, and how far it turns for each control.

## Sound

In the battle. We have no free recording of these, so the nearest one we have plays. All Proposed.

| Sound | What you hear |
|---|---|
| 105 mm howitzer | A larger howitzer, 155 mm, raised a little in pitch |
| 30 mm cannon | A 25 mm GAU-12, a real aircraft gun with turning barrels |
| Small bombs | A falling bomb made on a computer |

## Damaged and destroyed

Two more versions, made in `wreck.js`. The viewer shows them from the menu that starts with "As new". In the battle it looks damaged below half its health and leaves the destroyed one behind.

| Rule | Value | State |
|---|---|---|
| Damaged | It still flies and fires. One engine is on fire, and there are holes in the body and the wing | Proposed |
| Destroyed | It falls burning and breaks up where it hits the ground. The nose, the tail and the right wing with its engine lie apart, and the middle is burnt out | Proposed |

## Still to do

- Flight, take-off, landing and the circle itself
- Gun flash, smoke, recoil and falling cases
- A crew that loads the guns
- A viewer menu for the gear, flaps and guns
- Flares that fool a missile (in the battle they are only for show), tyres and shock struts that squash
