# Ka-226T: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to the Ka-226T.

**Status:** waiting for the project owner's approval. In the battle it flies a squad. In the viewer the rotors turn and you can look round from the pilot's seat. A squad climbs in and out.

## In the battle now

The heliport makes it, and it carries soldiers. The numbers are in `core/game/data.js`.

| Rule | Value | State |
|---|---|---|
| Price and time | $400 and 400 oil, 20 seconds. A transport costs $600 and 600 oil | Proposed |
| Health, speed, height | 250, 40 m/s, 30 m. A transport has 500, 33 m/s, 34 m | Proposed |
| Seats | 6: one rifle squad, or two engineer squads or other teams of 3 | Decided |
| Getting in and out | It lands, the squad gets on in 5 seconds and off in 3, both sides at once. Two squads go one after the other | Proposed |
| Ground it lands on | Flat and open for 7 m each way. It looks up to 60 m around the place | Proposed |
| As fast as the Little Bird | The same times, through both doors | Decided |
| Soldiers aboard | They sit in the cabin | Proposed |
| Shot down in the air | Everyone aboard is lost | Proposed |
| Destroyed on the ground | The soldiers climb off badly hurt, as from a carrier | Proposed |
| Weapons | None | Proposed |
| Radar | The enemy's small map, his radar vehicles and his computer player have it 5 seconds after first picking it up | Decided |
| Seen by eye | Units with a clear line to it, and with it in range, shoot at it straight away | Decided |
| Air defence on radar only | With a clear line and in missile range it fires at once, though the helicopter is not yet shown | Proposed |
| Out of sight again | Once the enemy has lost it, the next time takes 5 seconds again | Proposed |

## Unit

| Rule | Value | State |
|---|---|---|
| Role | Russia's fast insertion helicopter: puts soldiers down quickly where they are needed | Decided |
| Carries | 6 soldiers: 1 squad of Motor Riflemen, or 2 engineer squads | Decided |
| American counterpart | MH-6M Little Bird | Decided |
| Colour | Olive green, like the rest of the Russian army | Decided |
| Members | 1 helicopter, no squad of its own | Proposed |
| Seats | Inside: two rows of 3 behind the pilots, facing forward | Proposed |
| Getting on and off | On the ground, through the sliding doors on both sides at once. As fast as the Little Bird | Proposed |
| Radar | Doesn't show at once: it appears on the enemy's small map, and to his radar vehicles, 5 seconds after they first pick it up. Time to get in and out before he knows | Decided |
| Seen by eye | Enemy units with a clear line of sight to it, and with it in range, can shoot at it straight away | Decided |
| Out of sight again | Once the enemy has lost it, the next time takes 5 seconds again | Proposed |
| Weapons | None | Proposed |
| Speed | 40, the same as the Little Bird. The real one is slower, but both sides have to be equal | Proposed |
| Health | 250, the same as the Little Bird. The Mi-8 has 500 | Proposed |
| Price | $400 and 400 oil, the same as the Little Bird | Proposed |
| First-person view | From the left-hand pilot's seat (works in the viewer) | Proposed |
| Mouse | Looks round; the helicopter keeps its heading (works in the viewer) | Proposed |
| W and S | Fly forward and back | Proposed |
| A and D | Turn left and right | Proposed |
| Space | Climb | Proposed |
| C | Descend and land | Proposed |
| Left click | Not used | Proposed |
| Right click | Look straight down at the landing point | Proposed |

It carries no ammunition, so it never has to land to rearm.

## Getting in and out

The owner asked for the animations, for loading as fast as the Little Bird, and suggested both doors. The rest is Proposed. It works in the unit viewer: choose "Soldiers get in". In the battle the squad walks and climbs a shorter way, without these movements yet.

| What | How |
|---|---|
| Way in | Both side doors at once, at a jog: a boot on the sill and the left hand on the door frame. The cabin is only 1.2 m high, so they go bent double |
| Order | 3 men through the right door and 2 through the left. The back row fills first |
| Time | A squad of 5 is in after 5 seconds and out after 3, the same as the Little Bird. Two engineer squads take half a second longer |
| Not real yet | The front row blocks the way to the back row, so the first men pass through its seats |

## When it is destroyed

Shared rules apply: the camera returns to the command view, and the player selects another unit. Proposed: soldiers aboard are lost if it is destroyed in the air.

## Moving parts

| Part | How it moves |
|---|---|
| `lower_rotor`, `upper_rotor` | Three blades each. Turn in opposite directions about the same mast, about 30 radians a second in flight. There is no tail rotor |
| `door_right`, `door_left` | Built open. Slide 0.92 m forward to shut |
| `main_wheel_right`, `main_wheel_left`, `nose_wheel_right`, `nose_wheel_left` | Turn on their axles |
| `seat_1` to `seat_6` | Don't move. They mark where the six soldiers sit |

Show the rotors slower than their real speed, or they flicker on a screen. The viewer does.

## Damaged and destroyed

Two more versions, made in `wreck.js`. The viewer shows them from the menu that starts with "As new". In the battle it looks damaged below half its health and leaves the destroyed one behind.

| Rule | Value | State |
|---|---|---|
| Damaged | It still flies and carries soldiers. The left engine is on fire, and there are holes in the tail and the nose | Proposed |
| Destroyed | It falls burning, and where it hits the ground both tail booms break off with their fins, the wheels fold and the blades of both rotors hang down | Proposed |

## Still to do

- These climbing movements in the battle
- Front wheels that swing round when it turns on the ground
- Blades that lift and flex as the rotor speeds up
