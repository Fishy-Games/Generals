# Russian Airfield: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to this building.

**Status:** the model is waiting for approval. In the viewer you can choose each of the five sizes, fold and swing all the doors, and the radar turns. In the battle it makes planes, grows, opens each hangar's own doors and rearms planes.

**In the battle now:** the runway, tower and stores share 4,000 health. Each hangar has its own, can be destroyed and can be rebuilt by engineers, and a badly damaged runway is shut. **Simpler than the rules below:** nobody is knocked down by jet blast, repair in the hangar is free and there is no demolition charge. It covers all the ground it could ever need, 99 by 151 m, from the start.

## Building

| Rule | Value | State |
|---|---|---|
| Role | Keeps, rearms and repairs planes | Decided |
| Built by | Sappers | Decided |
| Each side | Has its own airfield | Decided |
| Colour | Olive green | Decided |
| How many | A player can build several | Decided |
| Needs first | A power plant and a war factory | Proposed |
| Power | Needs power. Without it, planes take twice as long to make, rearm and repair | Proposed |
| Vision | Sees 200 m all round from the control block | Proposed |
| First-person view | None. Nobody climbs into a building, so the zoom stops outside | Proposed |

Both airfields have the same ground plan, health, prices and times, so neither side starts ahead.

## Growing

An airfield starts with one hangar. Each upgrade is paid for and adds one hangar (Decided). There are never more than 4 hangars, so never more than 4 planes (Decided). The last upgrade makes room for the giants, such as the Tu-95 (Decided).

| Size | Planes it keeps | Ground, front to back by side to side | Price | State of the price | Time, Proposed |
|---|---|---|---|---|---|
| 1 hangar | 1 fighter | 59 x 35 m, and the runway | 2,000 to build | Proposed | 45 seconds with one engineer team |
| 2 hangars | 2 fighters | 59 x 52 m, and the runway | 1,000 | Decided | 30 seconds |
| 3 hangars | 3 fighters | 59 x 70 m, and the runway | 1,500 | Decided | 30 seconds |
| 4 hangars | 4 fighters | 59 x 87 m, and the runway | 2,000 | Decided | 30 seconds |
| Big hangar | 3 fighters and 1 giant | 98 x 150 m in all | 2,500 | Decided | 60 seconds |

| Rule | Value | State |
|---|---|---|
| Order | One size after another. None can be skipped | Proposed |
| Big hangar | One big hall takes the place of the 4th hangar, so 4 planes stays the most | Proposed |
| Plane in the 4th hangar | Must leave before the big hall is started. It needs a free hangar elsewhere | Proposed |
| Where it grows | To its left. The player sees the ground needed for the next size, and nothing else can be built there | Proposed |
| While it grows | The other hangars and the runway keep working | Proposed |

## Planes

| Rule | Value | State |
|---|---|---|
| Belonging | Every plane belongs to one hangar. Without a free hangar no plane can be made | Decided |
| Ammunition and fuel | Limited. When they are used up, the plane flies home | Decided |
| Rearm and refuel | 5 minutes in its hangar before it can fly again | Decided |
| Why | It makes planes vulnerable on the ground | Decided |
| While it rearms | It stands in its hangar with the doors open, so it can be hit | Proposed |
| Repair | In the same 5 minutes, free of charge | Proposed |
| Makes | Su-57 in a fighter hangar, Tu-95 in the big hall once it exists | Proposed |
| Price and time of a plane | In that plane's own rules | Proposed |
| Queue | One plane for each free hangar, made one after another. Cancelling gives the money back | Proposed |
| If its hangar or airfield is gone | A plane in the air moves to another free hangar of the same player. See "Nowhere to land" | Proposed |

## Take-off and landing

The owner asked for a runway long enough to take off and land on (Decided). It is 150 m long and 26 m wide, runs across the front of every shelter, and is there from the first size on (Proposed). A real fighter needs hundreds of metres, so the game still cheats a little.

| Rule | Value | State |
|---|---|---|
| Way to the runway | The jet rolls straight out along the white line, turns on to the runway, rolls to the start by the control block and turns round there | Proposed |
| Take-off | From the start of the runway, away from the tower, 150 m with full afterburner, then a steep climb. About 5 seconds | Proposed |
| Landing | On the runway from the end with more map behind it, and it stops within its length. Then it rolls backward into its hangar, so it stands facing out | Proposed |
| Giants | Roll straight out of the big hall on to the runway. They are too long to turn round on it, so they back up to the start. They need all of its length | Proposed |
| One at a time | One plane uses the runway at a time. Others circle, or wait behind the yellow or red line in front of the hangars | Proposed |
| Something in the way | Nothing can be built on the runway or the concrete, and units standing there step aside | Proposed |

## Ground crew

Only for show: they cost nothing, change no time, and can't be ordered, selected, hit or counted. In the viewer, choose "Rearming a jet" or "Rearming the Tu-95".

| Rule | Value | State |
|---|---|---|
| Who | Four for each hangar that has a plane: one with two wands, one with the fuel hose, two with a trolley | Proposed |
| The Tu-95 | Has loading work of its own, true to its weapons | Decided |
| Rolling in | The one with the wands stands beside the way, clear of the wings, and waves the plane in. The other three hurry out of an empty hangar with the trolley before the plane comes. In the big hall they wait along the wall | Proposed |
| Loading a Su-57 | Four short-range missiles on a light trolley. One man turns a crank, the other guides the missile with both hands at its tip until it is up in the side bay | Proposed |
| Loading the Tu-95 | Four 500 kg bombs on a long, heavy trolley, pushed in under the open bomb bay. Each is winched up on two cables while one man steadies it | Proposed |
| Fuel | The nozzle locks on to the plane. The man lets go of it, steps back for a while and comes back to look | Proposed |
| Pace | They work in rounds with pauses, because rearming takes 5 minutes, and are out of the way about 10 seconds before the plane is ready | Proposed |
| Rolling out | The one with the wands calls the plane forward and shows it the runway | Proposed |
| When the airfield or the plane is hit | Whoever has empty hands and is not at the crank runs to the side, and comes back when it has been quiet for 8 seconds | Proposed |
| Helicopter on the spot beside hangar 1 | Whoever waits outside that hangar runs back beside the shelter until it has gone | Proposed |
| Running | Where time is short | Decided |

## Helicopters

| Rule | Value | State |
|---|---|---|
| When | If the player's heliport is destroyed, helicopters can rearm and refuel at an airfield | Decided |
| Where | They land beside it or on the tarmac. There is a marked spot beside the hangars for one | Decided |
| Planes | None can take off or land while a helicopter is doing this | Decided |
| How long | 1 minute, as at the heliport | Proposed |

## Damage

| Rule | Value | State |
|---|---|---|
| Health of the airfield | 4,000 for the runway and control block, against 5,000 for the command centre | Proposed |
| Health of a fighter hangar | 1,500 each | Proposed |
| Health of the big hall | 3,000 | Proposed |
| A hangar is destroyed | The plane in it is lost. The rest of the airfield keeps working | Proposed |
| Aiming | A click, a tap or a shot at a hangar damages that hangar. One at the runway, tower or stores damages the airfield's own health | Proposed |
| Plane inside a lost hangar | Lost. A plane that has not yet rolled out through the doors counts as inside | Proposed |
| Plane of a lost hangar that is out | It takes another free hangar, on any of the player's airfields. After landing it turns in to a free one beside it, or takes off again | Proposed |
| Nowhere to land | With no free hangar, or a shut runway, a plane stays up for 5 minutes. Then it is lost | Proposed |
| Plane being made | Waits, finished, until a hangar is free. Cancelling gives the money back | Proposed |
| Hangar being rebuilt | Takes no plane until it is finished. It can be shot again, and the money is then lost | Proposed |
| Rebuilding a hangar | Engineers rebuild it for half the price of the upgrade that added it ($500 for the first, the same as the second), in 30 seconds. The big hall takes 60 | Proposed |
| The airfield is destroyed | Every plane rearming or refuelling in it is destroyed too | Decided |
| Plane in a hangar, doors open | Shots through the doorway hit the plane | Proposed |
| Plane in a hangar, doors shut | Safe until the hangar is destroyed | Proposed |
| Rifles and machine guns | Almost no damage to the buildings | Proposed |
| Tank guns and anti-tank missiles | Normal damage | Proposed |
| Demolition charge | Takes a quarter of the health of what it is placed on | Proposed |
| Below a quarter of its health | The runway is cratered: no take-off or landing until engineers repair it | Proposed |
| Shut runway | It stays shut until it is repaired to half health. Planes wait in their hangars or stop where they are taxiing. One already on its take-off run or on the last 60 m of its landing carries on | Proposed |
| Repair | A team brings it from half to full health in about 60 seconds | Proposed |
| Defence | It has no guns and can't be garrisoned. It needs units to guard it | Proposed |
| Capture | It can't be captured, only destroyed | Proposed |

## When it is destroyed

| Rule | Value | State |
|---|---|---|
| Planes being made | Lost, and the money is not returned | Proposed |
| What is left | Broken hangars that block the way for 30 seconds, then sink to rubble units can cross | Proposed |

## Controls

| Input | Action | State |
|---|---|---|
| Left click on it | Select it and show its hangars, what it can make and the next upgrade | Proposed |
| Right click on the ground | Set the point new planes fly to | Proposed |
| Right click on it with a plane selected | The plane flies home early to rearm, if its own hangar is there | Proposed |

## Moving parts

Built, and playable from the movement menu in the viewer.

- **Fighter hangar gates:** two heavy leaves on each, hinged on the portal. Each swings 90 degrees forward on a wheel that runs on a curved rail. The opening is 14.7 m wide and 6.6 m high.
- **Big hall doors:** eight leaves on each side, folding like a concertina along a rail. The opening is 53.3 m wide and 13 m high.
- **Radar on the control block:** turns all the time, once in about 8 seconds.

The exported `.json` lists every hinge, the radar, the five sizes, where each plane stands and where it starts its take-off.

## Still to do

- Damaged, destroyed and half-built versions
- An arresting wire that pulls out, and a windsock that moves in the wind
- Lamps that light up at night
- Sounds
