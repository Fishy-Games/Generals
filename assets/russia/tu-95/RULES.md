# Tu-95: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to the Tu-95.

**Status:** the model is waiting for approval. The propellers turn, and the bomb bay, landing gear, tail guns and control surfaces are on hinges. The battle has it: it rolls out, takes off, patrols, fights, lands and rearms. Flying it in first person comes later.

## Unit

| Rule | Value | State |
|---|---|---|
| In the game | Yes, as Russia's giant. The USA has the AC-130 | Decided |
| Colour | Olive green, like every Russian aircraft here. The real one is silver or pale grey | Decided |
| Taking control | Select it, then scroll in to the cockpit. Scroll out to leave | Decided |
| Role | Heavy bomber: flies over the target in a straight line and drops a row of bombs | Proposed |
| Version | The outside of the Tu-95MS. The real MS carries cruise missiles. Earlier versions carried bombs like these | Proposed |
| Members | 1 aircraft, no squad | Proposed |
| First-person view | From the left pilot's seat, over the refuelling probe (works in the viewer) | Proposed |
| Mouse | Steers: it turns slowly towards where the player looks | Proposed |
| W and S | Speed up and slow down. It can't stop in the air | Proposed |
| A and D | Roll left and right | Proposed |
| Left click | Bombs: drop one, hold to drop a row. Tail guns: fire | Proposed |
| Right click | Bombs: look down through the bomb sight. Tail guns: zoom in | Proposed |
| 1 and 2 | Bombs, tail guns | Proposed |

## Where it is based

| Item | Value | State |
|---|---|---|
| Home | The big hall, which is the last airfield upgrade. It belongs to that hall, one plane for each | Decided |
| Rearming and refuelling | 5 minutes in its hall before it can fly again | Decided |
| Airfield destroyed | A plane that is rearming or refuelling there is destroyed with it | Decided |
| Size | 50.04 m wide, 49.13 m long, 12.1 m high. It fits through the hall doors with its wheels down | Proposed |
| Take-off | Rolls the length of the runway and climbs slowly | Proposed |
| Orders from the command view | Move, attack, patrol between two points, circle an area, guard a place or a unit, return | Decided |
| Time in the air | 5 minutes, then it flies home by itself | Proposed |

## Weapons

| Weapon | Carried | Good against | State |
|---|---|---|---|
| 500 kg bombs | 12 in the bay: three rows, two deep, two across | Buildings, and tanks that stand still | Proposed |
| Tail guns | Two twin 23 mm guns, 1,200 rounds | Aircraft close behind it. A nuisance, not a defence | Proposed |

**A bombing pass (Proposed):** the bay doors open in 2.5 seconds, then a bomb falls every half second. At 90 m/s that puts them about 45 m apart, so all 12 cover a line of 500 m. Bombs fall straight on from the flight path and can't be steered. A moving vehicle can drive out from under them.

## Ammunition and reloading

| Item | Value | State |
|---|---|---|
| In the air | Nothing is reloaded. When the bombs are gone it goes home | Proposed |
| Who loads it | The ground crew in the hall. They wheel each bomb under the open bay and winch it up to its rack | Proposed |
| Tail guns | Belts laid in boxes behind the gunner's cabin by the ground crew. The gunner fires, nobody reloads in flight | Proposed |
| How long | 5 minutes for bombs, belts and fuel together | Decided |

## Values to test

| Item | Value | State |
|---|---|---|
| Price | $4,000, and 90 seconds to make | Proposed |
| Hitpoints | 900, three times a fighter | Proposed |
| Bombing | It flies straight over its target and drops until enough is falling to destroy it. A line the player draws comes later | Proposed |
| Speed | 65 m/s slowest, 90 m/s cruising, 110 m/s fastest | Proposed |
| Height above ground | 46 m in the battle, low enough to be seen from the command view | Proposed |
| Strong against | Buildings, parked vehicles, anything that can't move away | Proposed |
| Weak against | Fighters, anti-air vehicles and air defence sites. It can't dodge and is seen from far off | Proposed |
| Balance | Same price, hitpoints and hall as the AC-130. The Tu-95 hits hard once along a line, the AC-130 stays and fires for longer | Proposed |

## Weak zones

| Where it is hit | Damage | State |
|---|---|---|
| Engines | 1.5 times. Four hot engines, with fuel in the wing beside them | Proposed |
| Bomb bay | 1.5 times while the doors are open and bombs are inside | Proposed |
| Tail | 1.2 times | Proposed |
| Whole aircraft on the ground | 2 times. Any weapon can hit it there | Proposed |

## When it is destroyed

The shared rules apply (Decided): the camera returns to the command view, and the player selects another unit. Proposed: it loses height slowly, trailing smoke, and does damage where it hits the ground.

## Moving parts

Left and right parts end in `_left` and `_right`.

| Part | How it moves |
|---|---|
| `propeller_1_front` to `propeller_4_rear` | Four pairs, numbered from the left wing tip. The two in a pair turn against each other |
| `aileron`, `elevator`, `rudder` | Up to 25, 28 and 25 degrees each way |
| `flap_inner`, `flap_outer` | Droop up to 35 degrees |
| `bay_door` | Swing down 86 degrees |
| `bomb_1` to `bomb_12` | Hide each one as it is dropped |
| `main_gear`, `main_bogie` | The leg swings back into the pod behind the engine, and its four wheels turn over on the way |
| `main_wheel_door`, `main_leg_door` | Two pairs under each pod. The wheel doors shut again once the legs are down |
| `nose_gear`, `nose_wheel_door`, `nose_leg_door` | The leg swings back, then the doors shut |
| `main_wheel_left_1` to `main_wheel_right_4`, `nose_wheel` | Roll on their axles |
| `tail_turret`, `tail_guns` | Turn 60 degrees each way and tip 40 degrees each way |

`bomb_release` marks where bombs leave, `tail_gun_muzzle` where the tail guns fire. The exported `.json` lists every hinge with its axis, its limits in degrees, and how far it turns for each control.

## Sound

In the battle. We have no free recording of these, so the nearest one we have plays. All Proposed.

| Sound | What you hear |
|---|---|
| 500 kg bombs | A falling bomb made on a computer |
| Tail guns | The 30 mm gun of a BMP-3 |

## Damaged and destroyed

Two more versions, made in `wreck.js`. The viewer shows them from the menu that starts with "As new". In the battle it looks damaged below half its health and leaves the destroyed one behind.

| Rule | Value | State |
|---|---|---|
| Damaged | It still flies and drops its bombs. One engine is on fire, and there are holes in the body and the wing | Proposed |
| Destroyed | It falls burning and breaks up where it hits the ground. The nose, the tail and the left wing with its engine lie apart, and the middle is burnt down to its ribs | Proposed |

## Still to do

- Flight, take-off and landing, bombs that fall
- Gear and control levers in the viewer's menu for aircraft with propellers
- Exhaust haze and smoke
- Shock struts and tyres that squash, nose wheels that steer
