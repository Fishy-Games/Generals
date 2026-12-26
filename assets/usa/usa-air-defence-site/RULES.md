# USA Patriot Site: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to this building.

**Status:** the model is waiting for approval. It works in the battle: it is built, fires at aircraft, runs out and reloads. What is not built yet is listed under Still to do.

## Building

| Rule | Value | State |
|---|---|---|
| Role | Fixed base defence that only hits aircraft | Decided |
| Type | A Patriot launcher and radar | Decided |
| Ground targets | It can't hit anything on the ground. Soldiers and vehicles can walk up and destroy it | Decided |
| Built by | Combat Engineers | Decided |
| Colour | Desert tan | Decided |
| Size on the map | About 16 by 14 metres. Units drive round it, not through it | Proposed |
| Cost and time to build | 1,200, in 30 seconds for one engineer team | Proposed |
| How many | Up to 3 for each player | Proposed |
| Power | Needs power from the base. Without it the radar stops and it can't fire | Proposed |
| Vision | The radar shows aircraft within 1,200 m to the whole team. On the ground it sees only 150 m. Ranges are shortened to fit one map | Proposed |
| First-person view | None. Nobody climbs into a building, so the zoom stops outside | Proposed |

This site and the S-400 Site have the same health, price, range and damage, so neither side starts ahead.

## Weapon

| Rule | Value | State |
|---|---|---|
| Targets | Helicopters, jets and drones only | Decided |
| Missiles | 4 ready to fire, one in each box | Proposed |
| Range | 900 m, against 600 m for the missiles of a mobile anti-air vehicle. Shortened to fit one map, like every range in the game | Proposed |
| Closest range | 100 m. An aircraft right on top of it can't be hit | Proposed |
| Lock | 2 seconds before the first missile. The pilot is warned | Proposed |
| Time between missiles | 3 seconds | Proposed |
| Damage | Destroys a helicopter or drone. Takes 200 from a jet (two thirds of its health) or a heavy plane, more in the engines | Proposed |
| Decoys | A missile flies at 250 m a second, so a plane that turns away early can outrun it. It drops flares when a missile is close. That is only for show so far: they do not fool the missile yet | Proposed |
| Reload | The crew loads 4 new missiles in 40 seconds. No cost. It also does this when some are gone and nothing has been in range for 40 seconds | Proposed |
| Choosing a target | Fires by itself at the nearest aircraft in the air. The player can pick another | Proposed |
| Hold fire | The player can switch it off, so it stays hidden | Proposed |

## Damage

| Rule | Value | State |
|---|---|---|
| Health | 2,000, against 5,000 for the command centre and about 1,000 for a tank | Proposed |
| Rifles and machine guns | Little damage | Proposed |
| Tank guns and anti-tank missiles | Normal damage. Two tanks need about 57 seconds | Proposed |
| Demolition charge | Takes half its health | Proposed |
| Below half health | The radar is damaged: range drops to 500 m until it is repaired | Proposed |
| Repair | Engineers repair it. A team brings it from half to full health in about 40 seconds | Proposed |
| Capture | It can't be captured, only destroyed | Proposed |
| Soldiers inside | It can't be garrisoned, so it needs units to guard it | Proposed |
| When destroyed | The missiles burn and hurt anything within 10 m. The wreck blocks the way for 30 seconds, then units can cross it | Proposed |

## Controls

| Input | Action | State |
|---|---|---|
| Left click on it | Select it and show its range. The range also shows while a new one is placed | Proposed |
| Right click on an aircraft | Attack that one first | Proposed |

## Moving parts

Built, and playable from the movement menu in the viewer. The menu says **"Doors open"** because that is its only choice for buildings. Here it gets the launcher ready to fire. In the battle the launcher stands up when there is something to shoot at.

- **Launcher:** the four boxes tip up to 38 degrees about a hinge at the back, pushed by two rams. The turntable underneath then turns 24 degrees to show that it can. In the battle it turns to the target, up to 110 degrees each way (Proposed).
- **Search radar:** the small one by the gate turns all the time, once in 2 seconds.
- **Main radar:** stands still, like the real one. It steers its beam without moving.
- **Box covers:** stay shut, like the real ones. The missile bursts through.

The exported `.json` lists every hinge, the radar, and the point at the gate where units would appear. Nothing is made here, so no unit uses that point (Proposed).

## Sound

In the battle. We have no free recording of these, so the nearest one we have plays. All Proposed.

| Sound | What you hear |
|---|---|
| Long-range missiles | A real rocket launch from a HIMARS |

## Still to do

- Hold fire: a switch, so the site stays hidden
- Flares that fool a missile
- The demolition charge: Combat Engineers can't place one yet
- Burning missiles when it is destroyed, and a wreck that blocks the way
- Boxes that look empty after firing
- Damaged, destroyed and half-built versions
- Lamps that light up at night
- Sounds
