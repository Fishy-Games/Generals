# CH-47 Chinook: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to the Chinook.

**Status:** the model is waiting for approval. In the viewer the rotors turn, the ramp opens and closes, and you can look round from the pilot's seat. It doesn't fly, lift or fire yet.

## Unit

| Rule | Value | State |
|---|---|---|
| Role | USA heavy transport helicopter | Decided |
| Colour | Black, so it stands out on the desert map | Decided |
| Job | Fetches supplies and brings them to the supply centre | Decided |
| Slung load | Can carry a light vehicle hanging underneath | Decided |
| Members | 1 helicopter, no squad | Proposed |
| First-person view | From the right-hand pilot's seat (works in the viewer) | Proposed |
| Mouse | Looks round; the helicopter keeps its heading (works in the viewer) | Proposed |
| W and S | Fly forward and back | Proposed |
| A and D | Turn left and right | Proposed |
| Space and C | Climb and descend | Proposed |
| Left click | The window guns fire at what the player is looking at, if they can bear | Proposed |
| Right click | Look straight down past the hook, to line up a load | Proposed |
| F | Pick up or let go of the load | Proposed |

## Carrying

| Item | Value | State |
|---|---|---|
| Against the truck | Flies fast but loads slowly, and carries more | Decided |
| Where it loads | At supply points only, not at oil derricks | Decided |
| Supplies | One load is worth 600. A truck load is worth 300 | Proposed |
| Picking up | Hovers above the supply point and lifts the load on a long line. It doesn't land. 12 seconds, against a truck's 5 | Proposed |
| Setting down | Hovers above the marked square at the supply centre and lowers the load, 5 seconds | Proposed |
| By itself | Once sent to a supply point it goes back and forth until told to stop or the point is empty | Proposed |
| Light vehicle | One at a time, such as the desert buggy, from the middle hook. Never a tank or a Bradley | Proposed |
| Slung vehicle | Can't move or fire until it is set down | Proposed |
| One thing at a time | Supplies or a vehicle, not both | Proposed |
| If shot down | The load is lost with it | Proposed |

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
| Top speed | 60 m/s empty, 40 m/s with a load | Proposed |
| Height above ground | 15 to 60 m, 12 m while lifting | Proposed |
| Armour | Shrugs off rifle fire. One anti-air missile cripples it, two destroy it | Proposed |
| Guns | One 7.62 mm machine gun in the window on each side, for defence only | Proposed |
| Good against | Nothing. It should run from a fight | Proposed |
| Beaten by | Anti-air vehicles, attack helicopters, jets, heavy machine guns up close | Proposed |

**Even with the Mi-26 (Proposed).** The Mi-26 is much bigger in real life. In the game both carry the same 600 load, take the same damage, fly at the same speed, and cost the same. The Mi-26 only looks bigger, and is a little easier to hit. The Chinook is smaller, but its two rotors need a longer clear space.

**Where it lands.** On the heliport's pad. Both heliports were made bigger to fit it (Decided). It is made, rearmed and repaired there, standing on the large H and facing the front edge. If the pad is in use it waits in the air nearby. Its rotors are 18.3 m across and 30.1 m long together, with at least 1.5 m to spare round them (Proposed).

Price and build time wait for the economy.

## When it is destroyed

Shared rules apply: the camera returns to the command view, and the player selects another unit. Proposed: it spins down and crashes rather than vanishing.

## Moving parts

| Part | How it moves |
|---|---|
| `front_rotor` | Turns about a shaft leaning 9 degrees forward, anticlockwise seen from above, 23.6 radians a second in flight |
| `rear_rotor` | Turns about a shaft leaning 4 degrees forward, the other way, at exactly the same speed |
| `ramp` | Built shut. Tips down 33 degrees to the ground about its front edge |
| `front_wheel_outer_right`, `front_wheel_inner_right`, `rear_wheel_right`, and the same on the left | Turn on their axles |
| `window_gun_right`, `window_gun_left` | Swing about their window mounts |

**Always turn both rotors together, from the same starting angles.** Their circles overlap by about 6 m. A blade of one passes midway between two blades of the other, and they would hit if one rotor ran ahead.

| Marked place | What it is for |
|---|---|
| `sling` | The middle hook, where a load on a line hangs |
| `hold` | The middle of the hold floor. Clear space between the seats: 7.6 m long, 1.3 m wide, 1.85 m high |

Show the rotors slower than their real speed, or they flicker on a screen. The viewer does.

## Damaged and destroyed

Two more versions, made in `wreck.js`. The viewer shows them from the menu that starts with "As new". In the battle it looks damaged below half its health and leaves the destroyed one behind.

| Rule | Value | State |
|---|---|---|
| Damaged | It still flies and carries. The right engine is on fire, and there are holes in the back and the cabin | Proposed |
| Destroyed | It falls burning. The back breaks off with its rotor, the blades hang down, and the cabin is burnt out | Proposed |

## Still to do

- The long line and the load on it
- Hooks that swing, and crew at the guns and the ramp
- Blades that lift and flex as the rotors speed up
- Landing gear that bends under the weight
