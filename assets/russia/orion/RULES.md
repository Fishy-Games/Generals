# Orion: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to the Orion.

**Status:** the model is built and waits for the owner's approval. In the viewer the propeller turns, the control surfaces and camera ball move, and the landing gear folds. In the battle the base radar sends it up. It flies there, circles, shows what is below and flies home.

## Unit

| Rule | Value | State |
|---|---|---|
| Role | Russian spy drone: circles a spot the player picks and clears a circle of the fog of war below it | Decided |
| Where it comes from | The base radar lets the player send up one | Decided |
| Colour | Olive green | Decided |
| Darker nose cover | The satellite dish sits under it. The real one is white | Proposed |
| Members | 1 drone, no squad | Proposed |
| Weapons | None, and no pylons under the wings | Proposed |
| Taking control | Select it, then scroll in to the view over its nose. Scroll out to leave | Proposed |

## Against the MQ-9 Reaper

The Orion is the answer to the USA's Reaper. In the game they do the same job equally well, so neither side has an advantage. They differ only in looks:

| | Orion | Reaper |
|---|---|---|
| Length and wing span | 8 by 16.2 metres | 11 by 20.1 metres |
| Tail | Two fins in a V | Two fins in a V and a third underneath |
| Propeller | Two blades | Three blades |
| Colour | Olive green | Pale grey |

## Spying

| Item | Value | State |
|---|---|---|
| Orders from the command view | Pick a spot. It flies in from the player's own edge of the map and circles until its time is up | Proposed |
| Circle it flies | 140 m across the middle, so it always banks gently | Proposed |
| Circle it clears | 250 m from the middle to the edge | Proposed |
| Time over the spot | 60 seconds, then it flies home by itself | Proposed |
| How many at once | 1 for each player | Proposed |
| Price and waiting time | 300 for each flight, then 90 seconds before the next | Proposed |
| If the base radar is destroyed | The drone flies home at once | Proposed |
| Enemy units hidden in buildings or bunkers | It doesn't show them | Proposed |

## Controls while the player is in it

| Input | Action | State |
|---|---|---|
| Mouse | Look round. The camera ball follows | Proposed |
| A and D | Make the circle tighter or wider | Proposed |
| W and S | Not used. It keeps its own speed | Proposed |
| Right click | Zoom in | Proposed |
| Left click | Mark the enemy in the middle of the view for the whole army, for 10 seconds | Proposed |

## Values to test

| Item | Value | State |
|---|---|---|
| Speed | 45 m/s, the same as the Reaper. The real one cruises at about 33 m/s | Proposed |
| Height above ground | 90 m | Proposed |
| Armour | Dies to one anti-air missile | Proposed |
| Weak against | Anti-air vehicles, air defence sites and fighter jets | Proposed |
| Rifles and machine guns | Can't reach it at its normal height | Proposed |

## When it is destroyed

The shared rules apply (Decided): the camera returns to the command view, and the player selects another unit. Proposed: it loses a wing and spins down rather than vanishing, and the fog of war returns over the next 5 seconds.

## Moving parts

Left and right parts end in `_left` and `_right`.

| Part | How it moves |
|---|---|
| `propeller` | Turns all the time |
| `flap` | Inner back edge of the wing, 15 degrees up to 35 down |
| `aileron` | Outer back edge of the wing, up to 25 degrees each way |
| `tail_flap` | Back edge of each fin, up to 30 degrees each way. Both together for climbing, opposite ways for turning |
| `camera_mount` | Turns the camera ball all the way round |
| `camera_ball` | Tips from 20 degrees up to 100 degrees down, just past straight down |
| `main_gear` | Main legs swing back into the body |
| `main_axle` | Turns the wheel square to its leg on the way, so the pair fit upright, side by side |
| `nose_gear` | Swings back |
| `main_wheel_door`, `nose_wheel_door` | Open while the legs swing, then shut |
| `main_leg_door`, `nose_leg_door` | Stay open while the wheels are down |
| `main_wheel_right`, `main_wheel_left`, `nose_wheel` | Roll on their axles |

The exported `.json` lists every hinge with its axis, its limits in degrees, and how far it turns for each control.

## Sound

In the battle. We have no free recording of these, so the nearest one we have plays. All Proposed.

| Sound | What you hear |
|---|---|
| Engine | A real small aeroplane with a piston engine |

## Damaged and destroyed

Two more versions, made in `wreck.js`. The viewer shows them from the menu that starts with "As new". In the battle it looks damaged below half its health and leaves the destroyed one behind.

| Rule | Value | State |
|---|---|---|
| Damaged | It still flies and watches. There are holes in the tail, the right wing and the nose | Proposed |
| Destroyed | It falls burning and breaks up where it hits the ground. The nose, the tail with the propeller and the left wing lie apart, and the middle is burnt down to its ribs | Proposed |

## Still to do

- Take-off and landing
- Separate controls for the camera ball
- A blurred disc for the propeller at full speed
- Shock struts and tyres that squash
