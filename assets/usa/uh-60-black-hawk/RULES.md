# UH-60 Black Hawk: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to the Black Hawk.

**Status:** the model is built and waiting for the project owner's look approval. In the viewer the rotors turn and the cabin doors stand open. It doesn't fly, carry or fire yet.

## Unit

| Rule | Value | State |
|---|---|---|
| Role | USA transport helicopter | Decided |
| Members | 1 helicopter, no squad of its own | Proposed |
| Carries | 1 rifle squad (5 soldiers), loaded and unloaded through the cabin doors | Proposed |
| Rappel | Soldiers can rappel from the cabin doors into buildings | Decided |
| Rappel detail | The helicopter hovers beside or above the building, doors open, and the squad ropes down one at a time; it cannot move or fire while they descend, and is at its most vulnerable | Proposed |
| Landing | Can land on open ground to load, unload and be repaired; loading on the ground is faster than rappelling | Proposed |
| First-person view | From the pilot's seat, right side, nose and door gun in view | Proposed |
| Mouse | Looks around from the pilot's seat; the helicopter keeps its heading | Proposed |
| W and S | Pitch forward and back: speed up and slow down | Proposed |
| A and D | Bank and turn left and right | Proposed |
| Space | Climb; C descends. (A stated exception to the shared keys, which leave Space and C unused for aircraft unless the unit says so) | Proposed |
| Left click | Fire the door guns | Proposed |
| Right click | Look down at the landing spot / rappel point | Proposed |
| Door guns | One machine gun each side, fired by the crew, not aimed by the pilot; they only bear to the sides and slightly forward | Proposed |
| Speed | 55 m/s flat out, about 200 km/h at game scale | Proposed |
| Altitude | Flies at one cruising height above the ground, higher over buildings; no free altitude control beyond climb and descend to land | Proposed |
| Health | Tougher than a Humvee, weaker than a Bradley: small arms chip it, anti-air and tank guns kill it quickly | Proposed |
| Cost and build time | Still to be set with the rest of the roster | Proposed |

The real aircraft carries 11 troops plus 2 pilots and 2 crew chiefs. One squad of 5 is proposed instead so a single Black Hawk moves exactly one game squad, no fractions.

## When it is destroyed

Shared rules apply: the camera returns to the command view, and the player selects another unit. Proposed: a squad aboard is lost with it if it is destroyed in the air; if it is forced down and survives the landing, the squad can get out.

## Rotors and doors

Built, and turning in the viewer. For an engine:

- `main_rotor` turns about its mast (+y), 16.36 m disc, about 27 radians a second at flight idle
- `tail_rotor` turns about its canted shaft, 3.35 m disc, about 135 radians a second, geared to the main rotor
- `door_left` and `door_right` slide along x: forward to close, aft to open. They are built open, slid aft
- Rotor speed follows the throttle: parked and shut down, spooling up, flight idle. The exported `.json` lists each rotor's axis, diameter and speed

## Still to do

- Cabin interior and cockpit instruments
- Rotor coning, blade flap and pitch change in flight
- Rappel ropes, and soldiers on them
- Decide whether the desert tan stays: real Black Hawks are dark olive drab, but AGENTS.md gives the USA desert tan
