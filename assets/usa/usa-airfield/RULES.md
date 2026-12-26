# USA Airfield: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to this building.

**Status:** the model is waiting for approval. In the viewer you can choose each of its five sizes, open and close all hangar doors, and see the radar turn. In the battle it makes planes, grows, opens each hangar's own doors and rearms planes.

**In the battle now:** the runway, tower and stores share 4,000 health. Each hangar has its own, can be destroyed and can be rebuilt by engineers, and a badly damaged runway is shut. **Simpler than the rules below:** nobody is knocked down by jet blast, repair in the hangar is free and there is no demolition charge. It covers all the ground it could ever need, 99 by 151 m, from the start.

## Building

| Rule | Value | State |
|---|---|---|
| Role | Makes, keeps, rearms and repairs planes | Decided |
| Built by | Combat Engineers | Decided |
| Each side | Has its own airfield | Decided |
| Colour | Desert tan | Decided |
| How many | A player can build several | Decided |
| Most planes | One for each hangar, so never more than 4 for each airfield | Decided |
| Needs first | A power plant and a war factory | Proposed |
| Power | Needs power. Without it, planes take twice as long to make, rearm and repair | Proposed |
| Vision | Sees 200 m all round from the tower | Proposed |
| First-person view | None. Nobody climbs into a building, so the zoom stops outside | Proposed |

Both airfields have the same sizes, health, prices and times, so neither side starts ahead.

## The five sizes

It starts with one hangar. Each upgrade is paid for and adds one, up to four (**Decided**). A last upgrade makes room for the giants, the AC-130 for the USA and the Tu-95 for Russia (**Decided**). It takes the fourth hangar down and puts one big hall there, so 4 planes stays the most (**Proposed**).

| Size | Planes | Ground it covers | Price | State of price | Time, one engineer team | State of time |
|---|---|---|---|---|---|---|
| 1 hangar | 1 fighter | 59 by 35 m, and the runway | $2,000 to build | Proposed | 45 seconds | Proposed |
| 2 hangars | 2 fighters | 59 by 52 m, and the runway | $1,000 | Decided | 30 seconds | Proposed |
| 3 hangars | 3 fighters | 59 by 70 m, and the runway | $1,500 | Decided | 30 seconds | Proposed |
| 4 hangars | 4 fighters | 59 by 87 m, and the runway | $2,000 | Decided | 30 seconds | Proposed |
| Big hangar | 3 fighters and 1 giant | 59 by 70 m, 72 by 61 m for the hall, and the runway | $2,500 | Decided | 60 seconds | Proposed |

| Rule | Value | State |
|---|---|---|
| Order | One step at a time. None can be skipped | Proposed |
| Where it grows | To the left, seen from the hangars looking out. The ground there must be free, or the upgrade can't start | Proposed |
| During an upgrade | The hangars that are already there keep working | Proposed |
| Plane in the fourth hangar | Has to move out before the big hall can start | Proposed |

## Making planes

| Rule | Value | State |
|---|---|---|
| Makes | F-22 Raptor, and the AC-130 once it exists and the big hall is built | Proposed |
| Price and time of a plane | In that plane's own rules | Proposed |
| Needs a free hangar | Each hangar keeps one plane. Without a free one, no new plane can be made | Proposed |
| Where they appear | In their own hangar, facing the front | Proposed |
| The doors | Fold open in 3 seconds, the big hall's in 8 | Proposed |
| Something in the way | Nothing can be built on the runway or the concrete, and units standing there step aside | Proposed |

## Take-off and landing

The owner asked for a runway long enough to take off and land on (**Decided**). It is 150 m long and 26 m wide, runs across the front of every hangar, and is there from the first size on (**Proposed**). A real F-22 needs hundreds of metres, so the game still cheats a little.

| Rule | Value | State |
|---|---|---|
| Way to the runway | The jet rolls straight out of its hangar along the yellow line, turns on to the runway, rolls to the start by the tower and turns round there | Proposed |
| Take-off | From the start of the runway, away from the tower, 150 m with full afterburner, then a steep climb. About 5 seconds | Proposed |
| Landing | On the runway from the end with more map behind it, and it stops within its length. Then it rolls backward into its hangar, so it stands facing out | Proposed |
| Giants | Roll straight out of the hall on to the runway. They are too long to turn round on it, so they back up to the start. They need all of its length | Proposed |
| One at a time | One plane uses the runway at a time. Others circle, or wait behind the yellow or red line in front of the hangars | Proposed |
| Blast | Soldiers standing between a jet and the deflector are knocked down, not hurt | Proposed |

## Rearming and repair

| Rule | Value | State |
|---|---|---|
| When | A plane has limited ammunition and fuel. When it is used up, it flies home | Decided |
| Rearm and refuel | 5 minutes in its hangar before it can fly again | Decided |
| Why so long | It makes planes vulnerable on the ground | Decided |
| Doors | Stay open while the plane is rearmed, so it can be seen and hit | Proposed |
| Cost of rearming | Free | Proposed |
| Repair | During the same 5 minutes, back to full health, for a quarter of the plane's price at most | Proposed |
| Home hangar lost | The plane goes to another free hangar of the same player. See "Nowhere to land" | Proposed |

## Ground crew

Only for show: they cost nothing, change no time, and can't be ordered, selected, hit or counted. In the viewer, choose "Rearming a jet" or "Rearming the AC-130".

| Rule | Value | State |
|---|---|---|
| Who | Four for each hangar that has a plane: one with two wands, one with the fuel hose, two with a trolley | Proposed |
| The AC-130 | Has loading work of its own, true to its weapons | Decided |
| Rolling in | The one with the wands stands beside the way, clear of the wings, and waves the plane in. The other three hurry out of an empty hangar with the trolley before the plane comes. In the big hall they wait along the wall | Proposed |
| Loading a F-22 | Four short-range missiles on a light trolley. One man turns a crank, the other guides the missile with both hands until it slides into the side bay | Proposed |
| Loading the AC-130 | Howitzer shells, one at a time in both arms, and cans of 30 mm rounds, one in each hand, from a trolley to the crew door, and up into it | Proposed |
| Fuel | The nozzle locks on to the plane. The man lets go of it, steps back for a while and comes back to look | Proposed |
| Pace | They work in rounds with pauses, because rearming takes 5 minutes, and are out of the way about 10 seconds before the plane is ready | Proposed |
| Rolling out | The one with the wands calls the plane forward and shows it the runway | Proposed |
| When the airfield or the plane is hit | Whoever has empty hands and is not at the crank runs to the side, and comes back when it has been quiet for 8 seconds | Proposed |
| Helicopter on the spot beside hangar 1 | Whoever waits outside that hangar runs back beside the shelter until it has gone | Proposed |
| Running | Where time is short | Decided |

## Helicopters

| Rule | Value | State |
|---|---|---|
| Normally | Helicopters rearm and refuel at the heliport | Decided |
| If the heliport is destroyed | They can rearm and refuel at an airfield, by landing beside it or on the tarmac. There is a marked spot beside the hangars for one | Decided |
| Planes meanwhile | No plane can take off or land while a helicopter is doing that | Decided |
| Time | 1 minute, the same as on the heliport | Proposed |

## Damage

| Rule | Value | State |
|---|---|---|
| Health of the airfield | 4,000 for the runway, tower and stores together, against 5,000 for the command centre | Proposed |
| Health of a hangar | 1,500 each, on its own | Proposed |
| Health of the big hall | 3,000 | Proposed |
| Airfield destroyed | Everything is lost. Planes rearming or refuelling in it are destroyed too | Decided |
| A hangar destroyed | The plane in it is lost. The rest of the airfield keeps working | Proposed |
| Aiming | A click, a tap or a shot at a hangar damages that hangar. One at the runway, tower or stores damages the airfield's own health | Proposed |
| Plane inside a lost hangar | Lost. A plane that has not yet rolled out through the doors counts as inside | Proposed |
| Plane of a lost hangar that is out | It takes another free hangar, on any of the player's airfields. After landing it turns in to a free one beside it, or takes off again | Proposed |
| Nowhere to land | With no free hangar, or a shut runway, a plane stays up for 5 minutes. Then it is lost | Proposed |
| Plane being made | Waits, finished, until a hangar is free. Cancelling gives the money back | Proposed |
| Hangar being rebuilt | Takes no plane until it is finished. It can be shot again, and the money is then lost | Proposed |
| Rebuilding a hangar | Engineers rebuild it for half its upgrade price ($500 for the first, the same as the second), in 30 seconds. The big hall takes 60 | Proposed |
| Plane with the doors open | Takes damage from anything that hits it through the opening | Proposed |
| Plane with the doors shut | Safe until the hangar is destroyed | Proposed |
| Rifles and machine guns | Almost no damage to the buildings. Normal damage to a plane through open doors | Proposed |
| Tank guns and anti-tank missiles | Normal damage | Proposed |
| Demolition charge | Takes a quarter of the airfield's health, or destroys one fighter hangar | Proposed |
| Below a quarter of the airfield's health | The runway is cratered: no take-off or landing until engineers repair it | Proposed |
| Shut runway | It stays shut until it is repaired to half health. Planes wait in their hangars or stop where they are taxiing. One already on its take-off run or on the last 60 m of its landing carries on | Proposed |
| Repair | Engineers repair it. A team brings it from half to full health in about 60 seconds | Proposed |
| Defence | It has no guns and can't be garrisoned. It needs units to guard it | Proposed |
| Capture | It can't be captured, only destroyed | Proposed |

## When it is destroyed

| Rule | Value | State |
|---|---|---|
| Planes being made | Lost, and the money is not returned | Proposed |
| Planes in the air | Keep flying. See "Home hangar lost" | Proposed |
| What is left | Broken hangars that block the way for 30 seconds, then sink to rubble units can cross | Proposed |

## Controls

| Input | Action | State |
|---|---|---|
| Left click on it | Select it and show what it can make, and the next upgrade | Proposed |
| Right click on the ground | Set the point new planes fly to | Proposed |
| Right click on it with a plane selected | The plane lands, rearms and is repaired | Proposed |

## Moving parts

Built, and playable from the movement menu in the viewer. All doors open together there. In the game each hangar opens its own.

- **Fighter hangar doors:** two leaves on each side. The outer leaf is hinged on the hangar and swings 90 degrees forward. The inner leaf is hinged to it and folds back 180 degrees against it. The opening is then 14.7 m wide and 6.6 m high.
- **Big hall doors:** seven leaves on each side, each hinged to the one before. They fold up like a screen, beside the opening, which is then 53.2 m wide and 13 m high.
- **Radar on the tower:** turns all the time, once in about 6 seconds.

The exported `.json` lists every hinge, the radar, the five sizes with the parts to hide, the place of each plane and the start of the runway.

## Still to do

- Damaged, destroyed and half-built versions
- An arresting wire that pulls out, and a windsock that moves in the wind
- Lamps that light up at night
- Sounds
