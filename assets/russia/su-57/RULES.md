# Su-57: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to the Su-57.

**Status:** the model is waiting for the owner's approval. In the viewer the control surfaces and nozzles move, the weapon bays and canopy open, and the landing gear folds. The battle has it: it rolls out, takes off, patrols, fights, lands and rearms. Flying it in first person comes later.

## Unit

| Rule | Value | State |
|---|---|---|
| In the game | Yes, as Russia's fighter jet and the answer to the F-22 | Decided |
| Colour | Olive green, like the rest of the Russian army. Two tones | Decided |
| Taking control | Select it, then scroll in to the cockpit. Scroll out to leave | Decided |
| Role | Fighter jet: clears the sky of enemy aircraft | Decided |
| Members | 1 jet, no squad | Proposed |
| First-person view | From the pilot's seat, behind the head-up display (works in the viewer) | Proposed |
| Mouse | Steers: the jet turns towards where the player looks | Proposed |
| W and S | Speed up and slow down. It can't stop in the air | Proposed |
| A and D | Roll left and right | Proposed |
| Left click | Fire the selected weapon | Proposed |
| Right click | Zoom in and lock on to the aircraft in the middle of the view | Proposed |
| 1, 2 and 3 | Long-range missiles, short-range missiles, gun | Proposed |

## How it differs from the F-22

The two cost the same and should win about half their fights each (Proposed).

| | Su-57 | F-22 | State |
|---|---|---|---|
| Turning | Turns about 10% tighter, thanks to its movable root extensions, whole moving fins and round nozzles | Normal | Proposed |
| Hiding | Seen at 65% of the normal distance | Seen at 50% | Proposed |
| Long-range missiles | 4, reaching 1,650 m | 6, reaching 1,500 m | Proposed |
| Gun | 30 mm, few rounds, each one hits hard | 20 mm, many rounds | Proposed |
| Infrared ball | Can lock on out to 500 m without warning the target | None | Proposed |

In plain words: the F-22 sees first and carries more. The Su-57 reaches further and wins the turning fight.

## Where it is based

| Item | Value | State |
|---|---|---|
| Home | One hangar at an airfield. It belongs to that hangar, and an airfield has 4 at most | Decided |
| Rearming and refuelling | 5 minutes in its hangar before it can fly again | Decided |
| Airfield destroyed | A plane that is rearming or refuelling there is destroyed with it | Decided |
| Take-off | About 100 m along the runway, away from the tower, at 62 m/s | Proposed |
| Orders from the command view | Move, attack, patrol between two points, circle an area, guard a place or a unit, return | Decided |
| Time in the air | 3 minutes, then it flies home by itself | Proposed |
| Player in the cockpit when fuel runs low | A warning first, then it turns for home | Proposed |

## Weapons

| Weapon | Carried | Good against | State |
|---|---|---|---|
| Long-range missiles | 4, two in each main bay, one target each | Aircraft and helicopters out to 1,650 m | Proposed |
| Short-range missiles | 2, one in each side bay | Aircraft and helicopters in a turning fight | Proposed |
| 30 mm gun on the right, behind the cockpit | 150 rounds | Aircraft up close. Weak against tanks | Proposed |
| Ground attack | None, to match the F-22. That job is left for other units | | Proposed |
| Reloading | At the airfield only, 5 minutes for everything | | Decided |

The bay doors open before a missile leaves and shut straight after, about 2.5 seconds each way in the viewer.

## Values to test

| Item | Value | State |
|---|---|---|
| Speed | 90 m/s slowest, 160 m/s cruising, 250 m/s fastest. Far below the real jet, so it stays on the map | Proposed |
| Height above ground | 34 m in the battle, low enough to be seen from the command view | Proposed |
| Hiding lost | While a bay door or the landing gear is open, and for 3 seconds after firing | Proposed |
| Strong against | Helicopters and other aircraft | Proposed |
| Weak against | Anti-air units and buildings, above all with its bays open | Proposed |
| Armour | Dies to one anti-air missile. Rifles can't reach it in the air | Proposed |
| On the ground | Any weapon can destroy it while it is parked | Proposed |

The battle uses one speed, 160 m/s, and slows down to turn and to land. Price and every other number are in `core/game/data.js`.

## Getting in and out

The owner asked for the animations. The ladder, the way in and the times are Proposed. It works in the unit viewer: choose "Pilot gets in". The airfield in the battle doesn't show it.

| What | How |
|---|---|
| Who | The pilot. A soldier of the side is drawn for him, as there is no pilot figure yet |
| Way in | The canopy lifts. He climbs a crew ladder on the left, steps over the sill onto the seat and sits down |
| Way out | The same, backwards, once the canopy is up |
| Ladder | Hooked over the sill. It comes with the pilot and is not part of the aircraft's model |
| Time | About 12 seconds, 4 of them waiting for the canopy |

## When it is destroyed

The shared rules apply (Decided): the camera returns to the command view, and the player selects another unit. Proposed: in the air it breaks up and falls rather than vanishing.

## Moving parts

Left and right parts end in `_left` and `_right`.

| Part | How it moves |
|---|---|
| `tailplane` | Whole surface tips up to 25 degrees each way. Both together for climbing, opposite ways for rolling |
| `fin` | The whole fin turns, up to 15 degrees each way |
| `root_extension` | The movable part ahead of the wing. Droops up to 30 degrees, lifts up to 10 |
| `flaperon`, `aileron` | Back edges of the wing, up and down |
| `leading_edge_flap` | Droops up to 30 degrees |
| `nozzle` | Tips up to 15 degrees each way on a slanted hinge |
| `bay_door_front`, `bay_door_rear` | One pair for each main bay. Hang straight down when open |
| `side_bay_door` | Swings down and out |
| `main_gear` | Swings forward on one slanted hinge, which also lays the wheel flat |
| `nose_gear` | Folds backwards with its two wheels |
| `gear_door_outer`, `gear_door_inner`, `nose_gear_door` | Shut after the legs are in |
| `canopy`, `canopy_glass` | Lift 38 degrees together from the back edge. The windscreen stays put |
| `main_wheel_right`, `main_wheel_left`, `nose_wheel_right`, `nose_wheel_left` | Roll on their axles |
| `missile_1` to `missile_4`, `side_missile_right`, `side_missile_left` | Hide each one as it is fired. 1 and 2 are on the right, front bay first |

The exported `.json` lists every hinge with its axis, its limits in degrees, and how far it turns for each control.

## Sound

In the battle. We have no free recording of these, so the nearest one we have plays. All Proposed.

| Sound | What you hear |
|---|---|
| Long-range missiles | A real rocket launch from an American HIMARS |
| Short-range missiles | A real rocket launch from an American HIMARS |
| 30 mm gun | The 30 mm gun of an American A-10. It fires faster than the real one |
| Engine | A Su-35S, whose engine is the forerunner of this one |
| Taking off | A Su-35S taking off |

## Damaged and destroyed

Two more versions, made in `wreck.js`. The viewer shows them from the menu that starts with "As new". In the battle it looks damaged below half its health and leaves the destroyed one behind.

| Rule | Value | State |
|---|---|---|
| Damaged | It still flies and fires. The left engine is on fire, and there are holes in the right wing and the side | Proposed |
| Destroyed | It falls burning and breaks up where it hits the ground. The nose, the tail and the left wing tip lie apart, and the middle is burnt down to its ribs | Proposed |

## Still to do

- Flight, take-off and landing
- Engine flame, vapour and heat haze in the viewer. The battle has them
- Symbols on the head-up display and pictures on the screens
- Nozzle petals that open and close, and an infrared ball that turns
- Shock struts and tyres that squash
