# Mi-26: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to the Mi-26.

**Status:** waiting for the owner's approval of the look. In the viewer the rotors turn, the rear doors and ramp open, and you can look round from the pilot's seat. It doesn't fly, lift or carry anything yet.

## Unit

| Rule | Value | State |
|---|---|---|
| In the game | Yes, as Russia's heavy transport helicopter | Decided |
| Colour | Olive green, like the rest of the Russian army | Decided |
| Role | Brings supplies to the Russian supply centre. The answer to the Chinook | Decided |
| Members | 1 helicopter, no squad of its own | Proposed |
| Weapons | None. It drops flares: one use every 30 seconds, fools one missile | Proposed |
| First-person view | From the left-hand pilot's seat (works in the viewer) | Proposed |
| Mouse | Looks round; the helicopter keeps its heading (works in the viewer) | Proposed |
| W and S | Fly forward and back | Proposed |
| A and D | Turn left and right | Proposed |
| Space and C | Climb and descend. C near the ground lands | Proposed |
| Left click | Pick up or put down the load underneath | Proposed |
| Right click | Look straight down at the hook | Proposed |

## Supplies

| Rule | Value | State |
|---|---|---|
| A load | Worth 600, the same as the Chinook. A truck load is worth 300 | Proposed |
| Loading | Hovers over a supply point and lifts the load on a long line. It doesn't land. 12 seconds, the same as the Chinook, against a truck's 5 | Proposed |
| Where it loads | At supply points only, not at oil derricks, like the Chinook | Proposed |
| Unloading | Hovers at the supply centre and lowers the load onto the marked square. 5 seconds | Proposed |
| Working by itself | Goes back and forth until told to stop or the supply point is empty | Proposed |
| Losing it with a load | The load is lost | Proposed |

## Carrying other things

| Rule | Value | State |
|---|---|---|
| Underneath | One light vehicle on the hook, such as a buggy. No tanks | Proposed |
| In the hold | Nothing at first. The hold is 12 m long, 3.1 m wide and 2.5 m high under the winches, if the owner wants it used later | Proposed |
| Supplies or a vehicle | One or the other, never both | Proposed |
| With a load | A quarter slower | Proposed |

## Rearming and refuelling

| Rule | Value | State |
|---|---|---|
| New helicopter | Appears on the heliport, takes off and hovers above it | Decided |
| When it has to land | On the heliport, once all its ammunition is used up | Decided |
| Time on the ground | 1 minute | Decided |
| If the heliport is destroyed | It can land beside an airfield, or on its tarmac, and rearm there. No plane can take off or land meanwhile | Decided |
| Without weapons | It lands only to refuel or be repaired, when the player sends it | Proposed |

## Values to test

| Item | Value | State |
|---|---|---|
| Top speed | 55 m/s, slower than the attack helicopters at 75 | Proposed |
| Turning on the spot | Half as fast as the Ka-52 | Proposed |
| Height above ground | 20 to 60 m | Proposed |
| Armour | Shrugs off rifle fire. Dies to two anti-air missiles | Proposed |

Price and build time wait for the economy.

**Fair against the Chinook (Proposed):** the real Mi-26 lifts far more, but in the game both have the same load, price, speed and armour. Its size is only how it looks: count hits on a body the size of the Chinook's, so the bigger helicopter is not easier to shoot down.

## Where it lands

| Rule | Value | State |
|---|---|---|
| Heliport | It lands on the pad. Both heliports were made bigger to fit it | Decided |
| Room on the pad | At least 1.5 m between the turning rotors and anything tall | Proposed |
| Where it appears and is repaired | On the pad, with its middle point on the large H, facing the front edge | Proposed |
| Pad in use | It waits in the air nearby, like the other helicopters | Proposed |

## What beats what

| Against | Result | State |
|---|---|---|
| Pantsir's opposite number, the Stryker SHORAD, and air defence sites | Loses quickly. Keep it away from them | Proposed |
| Apache and jets | Loses. It can't shoot back, so escort it | Proposed |
| Tanks | Only in danger when it hovers low | Proposed |
| Soldiers | Rifles do nothing. Heavy machine guns wear it down slowly | Proposed |

## When it is destroyed

Shared rules apply: the camera returns to the command view, and the player selects another unit. Proposed: it spins down and crashes, and anything on the hook falls with it.

## Moving parts

| Part | How it moves |
|---|---|
| `main_rotor` | Turns about its shaft, which leans 4 degrees forward. About 14 radians a second in flight, clockwise from above |
| `tail_rotor` | Turns about a level shaft on the right of the fin. About 58 radians a second in flight |
| `ramp` | Turns down 42 degrees about a hinge at the end of the hold floor |
| `ramp_flaps` | Lie folded on the ramp and flip over to reach the ground |
| `rear_door_right`, `rear_door_left` | Swing out and up 82 degrees about hinges along their top edges |
| `main_wheel_1` to `main_wheel_4`, `nose_wheel_1`, `nose_wheel_2` | Roll on their axles, in pairs |

`sling` marks the hook under the belly, straight below the rotor. `hold` marks the middle of the hold floor. All rear doors open and shut together, only on the ground.

## Damaged and destroyed

Two more versions, made in `wreck.js`. The viewer shows them from the menu that starts with "As new". In the battle it looks damaged below half its health and leaves the destroyed one behind.

| Rule | Value | State |
|---|---|---|
| Damaged | It still flies and carries. The right engine is on fire, and there are holes in the tail boom and the hold | Proposed |
| Destroyed | It falls burning. The tail boom breaks off, the blades hang down, and the hold is burnt down to its ribs | Proposed |

## Still to do

- A line, a load and a slung vehicle
- Blades that lift as the rotor speeds up
- Legs that squat for loading
