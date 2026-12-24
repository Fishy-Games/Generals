# Russian S-400 Site: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to this building.

**Status:** the model is waiting for approval. In the viewer the launcher stands its tubes upright, the engagement radar swings round and the search radar turns. It doesn't fire or take damage yet.

## Building

| Rule | Value | State |
|---|---|---|
| Role | Fixed base defence that only hits aircraft | Decided |
| Type | An S-400 type launcher and radar | Proposed |
| Ground targets | It can't hit anything on the ground. Soldiers and vehicles can walk up and destroy it | Decided |
| Built by | Sappers | Decided |
| Colour | Olive green | Decided |
| Size on the map | About 16 by 14 metres. Units drive round it, not through it | Proposed |
| Cost and time to build | 1,200, in 30 seconds for one engineer team | Proposed |
| How many | Up to 3 for each player | Proposed |
| Power | Needs power from the base. Without it the radar stops and it can't fire | Proposed |
| Vision | The radar shows aircraft within 2,000 m to the whole team. On the ground it sees only 150 m | Proposed |
| First-person view | None. Nobody climbs into a building, so the zoom stops outside | Proposed |

This site and the Patriot Site have the same health, price, range and damage, so neither side starts ahead.

## Weapon

| Rule | Value | State |
|---|---|---|
| Targets | Helicopters, jets and drones only | Decided |
| Missiles | 4 ready to fire, one in each tube | Proposed |
| Range | 1,500 m, against about 1,000 m for the missiles of a mobile anti-air vehicle. Shortened to fit one map, like every range in the game | Proposed |
| Closest range | 100 m. An aircraft right on top of it can't be hit | Proposed |
| Lock | 2 seconds before the first missile. The pilot is warned | Proposed |
| Time between missiles | 3 seconds | Proposed |
| Damage | Destroys a helicopter or drone, takes about two thirds of a jet's health | Proposed |
| Decoys | Flares and hard turns can make a missile miss | Proposed |
| Reload | The crew loads 4 new missiles in 40 seconds. No cost | Proposed |
| Choosing a target | Fires by itself at the nearest aircraft. The player can pick another | Proposed |
| Hold fire | The player can switch it off, so it stays hidden | Proposed |

## Damage

| Rule | Value | State |
|---|---|---|
| Health | 2,000, against 5,000 for the command centre and about 1,000 for a tank | Proposed |
| Rifles and machine guns | Little damage | Proposed |
| Tank guns and anti-tank missiles | Normal damage. Two tanks need about 45 seconds | Proposed |
| Demolition charge | Takes half its health | Proposed |
| Below half health | The radar is damaged: range drops to 800 m until it is repaired | Proposed |
| Repair | Engineers repair it. A team brings it from half to full health in about 40 seconds | Proposed |
| Capture | It can't be captured, only destroyed | Proposed |
| Soldiers inside | It can't be garrisoned, so it needs units to guard it | Proposed |
| When destroyed | The missiles burn and hurt anything within 10 m. The wreck blocks the way for 30 seconds, then units can cross it | Proposed |

## Controls

| Input | Action | State |
|---|---|---|
| Left click on it | Select it and show its range | Proposed |
| Right click on an aircraft | Attack that one first | Proposed |

## Moving parts

Built, and playable from the movement menu in the viewer. The menu says **"Doors open"** because that is its only choice for buildings. Here it gets the launcher ready to fire.

- **Launcher:** the four tubes tip up from flat to upright, 90 degrees, about a hinge at the back, pushed by one ram. They end just above a steel plate on the ground.
- **No turntable:** missiles leave straight up and tip over towards the target, so it doesn't need to turn.
- **Search radar:** the one on the tower turns all the time, once in 7 seconds.
- **Engagement radar:** the cabin with the leaning face turns on its concrete base to look towards the attack, as the real one does. The menu turns it 30 degrees. It may turn up to 60 degrees each way (Proposed).
- **Tube covers:** stay shut. On the real one the cover goes as the missile leaves.

The exported `.json` lists every hinge, the radar, and the point at the gate where units would appear. Nothing is made here, so no unit uses that point (Proposed).

## Still to do

- Missiles, smoke and the launch itself
- Tubes that look empty after firing
- Damaged, destroyed and half-built versions
- Lamps that light up at night
- Sounds
