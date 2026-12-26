# USA Mobile Command Post: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to the mobile command post. What it turns into is in the [command centre's rules](../usa-command-centre/RULES.md).

**Status:** the model is waiting for approval. In the viewer the wheels roll and steer. In the battle the war factory makes it, it drives, and it unpacks into a command centre.

## Unit

| Rule | Value | State |
|---|---|---|
| Role | A command centre that can move until it is unpacked | Decided |
| Made at | The war factory, the same building that makes tanks | Decided |
| How often it unpacks | Once. It can't be packed up again | Decided |
| Type | A command cabin of our own design on the Oshkosh HEMTT A4, the truck our [supply truck](../hemtt/RULES.md) uses | Proposed |
| Colour | Desert tan | Decided |
| Cost | 2,500 and 500 oil, the price of a command centre and a little oil | Proposed |
| Time to build | 45 seconds | Proposed |
| How many | As many as the player can pay for | Proposed |
| Speed | 9 m/s across country, faster on roads. Slower than a supply truck | Proposed |
| Sight | 150 m | Proposed |
| Carries soldiers | No | Proposed |
| First-person view | The driver's, on the left of the cab (works in the viewer) | Proposed |
| W A S D | Drive and steer with the front four wheels. It can't turn on the spot | Proposed |
| Left and right click | Nothing. It has no weapons | Proposed |

The numbers are the same for both sides.

## Unpacking

| Rule | Value | State |
|---|---|---|
| How | Select it, choose **Unpack** and pick a place. It drives there and starts | Proposed |
| Where | Anywhere a command centre fits: level ground, off the roads, clear of other buildings. It doesn't need to be near another command centre | Proposed |
| Time | 30 seconds. It needs no engineers | Proposed |
| What it becomes | A full command centre: it makes engineers, gives power, and has its own range to build in, 220 m | Range: Decided. Number: Proposed |
| If the place is taken when it arrives | It stops beside it and waits for a new order | Proposed |
| If it is hit while unpacking | It can be destroyed, like any building that is going up | Proposed |

## Weapons

None. It needs other units to guard it.

## Armour

| Rule | Value | State |
|---|---|---|
| Health | 700, against 340 for a supply truck and 1,000 for a tank | Proposed |
| Armour | Light. Rifles hurt it slowly, tank guns and missiles stop it in a few hits | Proposed |

## When it is destroyed

- Shared rules apply: the camera returns to the command view, and the player selects another unit.
- Nothing is paid back. (Proposed)

## Moving parts

- **Wheels:** turn each wheel by the metres driven divided by its radius, 0.673 m. The first axle steers up to 23 degrees and the second up to 16. The spare doesn't turn.
- Everything on the cabin is fixed for now.

## Sound

In the battle. We have no free recording of these, so the nearest one we have plays. All Proposed.

| Sound | What you hear |
|---|---|
| Standing | A real generator, of another make |
| Driving | A real large diesel vehicle pulling away, of another make |

## Damaged and destroyed

Two more versions, made in `wreck.js`. The viewer shows them from the menu that starts with "As new". In the battle it looks damaged below half its health and leaves the destroyed one behind.

| Rule | Value | State |
|---|---|---|
| Damaged | It still drives and can unpack. A rocket blew a hole in the right side of the cabin, and the dish has holes in it | Proposed |
| Destroyed | Burnt out where it stood. The fire ate through the thin cabin walls, so the frame and the burnt radio racks show. The roof has sunk in with everything on it and the tyres have burnt off | Proposed |

## Still to do

- Unfolding in the battle: today the truck goes and the command centre rises in its place
- A dish that turns and a mast that goes up
- A driver, and hands that turn the steering wheel
- A burnt-out version
