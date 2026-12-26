# HEMTT Supply Truck: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to the HEMTT, the USA's supply truck. Loading and unloading must agree with the [supply point](../../neutral/supply-point/RULES.md) and the [supply centre](../usa-supply-centre/RULES.md).

**Status:** the model is waiting for approval. In the viewer the wheels roll and steer, the sides of the bed drop, and the load can be shown or taken away. In the battle it fetches supplies by itself and can follow the army. The player can't drive it yet.

## Unit

| Rule | Value | State |
|---|---|---|
| In the game | A supply truck for the USA | Decided |
| Role | Carries supplies from supply points to the supply centre, where they are turned into money | Decided |
| Type | Oshkosh HEMTT A4 cargo truck, M977A4 | Proposed |
| Colour | Desert tan | Decided |
| Made at | The supply centre. The first one comes free with it | Proposed |
| Cost | 500 | Proposed |
| Time to build | 15 seconds | Proposed |
| Carries soldiers | No | Proposed |
| First-person view | The driver's, on the left of the cab, over the steering wheel (works in the viewer) | Proposed |
| Mouse | Looks round from the driver's seat (works in the viewer) | Proposed |
| W and S | Drive forward and back | Proposed |
| A and D | Steer with the front four wheels. It can't turn on the spot | Proposed |
| Left and right click | Nothing. It has no weapons | Proposed |
| Top speed | 80 km/h on roads, 45 km/h across country, 15 km/h in reverse. A loaded truck is 10 percent slower | Proposed |
| Turning circle | About 14 m radius | Proposed |
| Sight | 150 m | Proposed |

The numbers are the same for the Russian supply truck, so neither side earns faster. The real HEMTT is listed at 100 km/h.

## Carrying supplies

| Rule | Value | State |
|---|---|---|
| A load | Worth 300 | Proposed |
| Loading | 5 seconds, standing on the steel lane of a supply point | Proposed |
| Unloading | 5 seconds at the dock of a supply centre. The money comes when it is done | Proposed |
| By itself | Once sent to a supply point it goes back and forth until told to stop or the point is empty | Proposed |
| When the point is empty | It waits there until it gets a new order | Proposed |
| When the player drives | It loads and unloads the same way: stop in the right place and wait. It goes back to work by itself when the player zooms out | Proposed |
| How it shows | The goods are on the bed when it is loaded, and the bed is bare when it isn't | Proposed |
| Taken by the enemy | No. A load can't be stolen | Proposed |

## Helping the army

It can leave its round and go with the army instead. It works in the battle.

| Rule | Value | State |
|---|---|---|
| How | Right click a friendly unit on the ground with the truck, or press Follow and pick one | Proposed |
| Where it drives | 28 m behind that unit, 20 m further back while they fight. When it is quiet it drives up to whoever needs something within 60 m of the unit | Proposed |
| When that unit is lost | It goes on with the nearest fighting unit within 150 m, or stops | Proposed |
| Ammunition | For soldiers and ground vehicles within 14 m, as many as stand there. 10 seconds for soldiers, 40 for vehicles | Proposed |
| Repairs | Ground vehicles within 14 m, one at a time, the worst first. 160 seconds for a full repair. The repair bay takes 40 | Proposed |
| What it costs | It comes out of the load. A full load of ammunition takes 10 percent of the unit's price, a full repair 20 percent | Proposed |
| In a fight | Nothing until 5 seconds after the last shot or hit. Truck and unit both stand still | Proposed |
| When it is empty | It stops helping and the player is told. Told to follow again, it fetches a load first | Proposed |
| Aircraft | Nothing. They rearm at their bases | Decided |
| Healing soldiers | No | Proposed |
| While it fetches supplies | It helps nobody, and brings the whole load home | Proposed |

## Weapons

None. It needs other units to guard it.

## Armour

Light. The cab stops rifle fire for a short time. The bed and the wheels have no protection.

| Hit by | Result | State |
|---|---|---|
| Rifles | A squad needs about 12 seconds | Proposed |
| Machine guns | Destroyed in about 6 seconds | Proposed |
| 25 mm, 30 mm and grenades close by | Destroyed in 3 or 4 hits | Proposed |
| Tank gun, missile or rocket | Destroyed in 1 hit | Proposed |

Machine gun fire doesn't suppress it.

## What beats it

| Against | Result | State |
|---|---|---|
| Any armed unit | Loses. It can only drive away | Proposed |
| Desert buggies | Its worst enemy: they are faster and hunt trucks | Proposed |
| Soldiers on foot | It can outrun them | Proposed |

## Getting in and out

The owner asked for the animations. Which way in, and the times, are Proposed. It works in the unit viewer: choose "Driver gets in". The battle doesn't show it.

| What | How |
|---|---|
| Who | The driver |
| Way in | His door swings open. He climbs the two steps under it holding the door post, ducks in and sits |
| Way out | The same, backwards |
| Moving part | `door_cab`: the driver's door, hinged at its front edge, opens 75 degrees |
| Time | About 7 seconds |

## When it is destroyed

- Shared rules apply: the camera returns to the command view, and the player selects another unit.
- The load is lost with it. Nobody gets the 300. (Proposed)

## Moving parts

- **Wheels:** turn each wheel by the metres driven divided by its radius, 0.673 m. The first axle steers up to 23 degrees and the second up to 16. The spare doesn't turn.
- **Drop sides:** three on each side, hinged along the bottom edge. They hang straight down when open, and all move together over 3 seconds.
- **Load:** `load` holds everything on the bed. The game hides it when the truck is empty.
- **Crane:** folded, and fixed for now.

## Sound

In the battle. We have no free recording of these, so the nearest one we have plays. All Proposed.

| Sound | What you hear |
|---|---|
| Standing | A real heavy diesel lorry, of another make |
| Driving | A real large diesel vehicle pulling away, of another make |

## Damaged and destroyed

Two more versions, made in `wreck.js`. The viewer shows them from the menu that starts with "As new". In the battle it looks damaged below half its health and leaves the destroyed one behind.

| Rule | Value | State |
|---|---|---|
| Damaged | It still drives and carries. A rocket burst in the bed: the middle side board on the right is torn open and the pallet behind it is burnt. Bullet holes in the cab | Proposed |
| Destroyed | Burnt out where it stood. Only ash and the steel drums are left of the load. The side boards hang down or lie beside it, the cab roof has sunk in and the tyres have burnt off | Proposed |

## Still to do

- Wheels and springs that move over bumps
- A driver, and hands that turn the steering wheel
- A crane that unfolds and lifts the goods
- A load that goes on a pallet at a time
- A burnt-out version
