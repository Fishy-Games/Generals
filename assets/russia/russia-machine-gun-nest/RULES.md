# Russian Machine Gun Nest: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to this building.

**Status:** the model is waiting for approval. In the battle it comes with a machine gun team inside, and one man of it fires the gun. Any other squad can take over. The other men go in with him, so they do not stand apart behind the wall. Pinning, and enemy use of an empty nest, are not in the game yet.

## Building

| Rule | Value | State |
|---|---|---|
| Role | A heavy machine gun behind sandbags | Decided |
| Gun | 12.7 mm Kord on the 6T7 tripod | Proposed |
| Gun size | 1.980 m long with its shoulder stock and a 1.070 m barrel, as published | Proposed |
| Built by | Engineers | Decided |
| Colour | Olive green | Decided |
| Shape | A sandbag wall with earth heaped against it, and a roof of logs and earth over the way in | Proposed |
| Size on the map | About 5.8 metres across. The wall is about 1.1 m high | Proposed |
| Comes with | A machine gun team, already inside. It is a normal team: it can leave, and another squad can take its place | Decided |
| Cost and time | 700: 300 for the nest and 400 for the team. 12 seconds for one engineer team | Proposed |
| With 100 units already | The nest comes without its team | Proposed |
| How many | Up to 4 for each player | Proposed |
| First-person view | None for now. Nobody climbs into a building, so the zoom stops outside | Proposed |

## Who fires it

| Rule | Value | State |
|---|---|---|
| Gunner | It needs a soldier inside to fire. An empty nest does nothing | Proposed |
| Why | Bases have no guns that work by themselves, so matches don't last for hours | Decided |
| Who can go in | One man from any squad on foot. The rest of his squad stays close behind the wall | Proposed |
| Going in or out | 2 seconds, through the opening at the back | Proposed |
| If the gunner dies | The gun falls silent until another man takes over, 2 seconds later at the earliest | Proposed |
| Enemy soldiers | Can use a nest that has been left empty | Proposed |

## What it hits

| Target | Effect | State |
|---|---|---|
| Soldiers | Heavy damage, and it pins them | Proposed |
| Light vehicles | Normal damage | Proposed |
| Helicopters | Light damage, and only when they are far enough away for the gun to reach that high | Proposed |
| Tanks | None | Proposed |
| Buildings | Almost none | Proposed |

## Suppression

The same as the machine gun teams: see the [PKP Machine Gun Team](../pkp-team/RULES.md).

| Rule | Value | State |
|---|---|---|
| Effect | Enemy soldiers under its fire take cover and can't shoot back | Decided |
| How it ends | The squad is free 1 second after the fire stops, whatever the reason: the gunner is killed, stops firing, reloads or turns to another squad | Decided |
| The other way out | Retreating to base | Decided |
| Gaps between bursts | Each new burst starts the 1 second again | Proposed |
| How long it takes | About 1.5 seconds of steady fire landing on or near the squad | Proposed |
| The gunner himself | Can't be pinned while he is behind the wall | Proposed |

## The gun

| Item | Value | State |
|---|---|---|
| Rate of fire | 650 rounds a minute | Proposed |
| Belt | 50 rounds | Proposed |
| Reload | 3.7 seconds | Proposed |
| Range | A quarter further than a machine gun team | Proposed |
| Turns | 60 degrees to each side | Proposed |
| Tips | 5 degrees down to 12 degrees up. Lower and it would hit its own wall, higher and its back end would hit the table | Proposed |

The Kord fires faster but its belts are shorter, so over a minute both guns fire about the same number of rounds: 400 a minute in the game. The final numbers must be tested so neither side is ahead.

## Moving parts

Two hinges, one on the other. Both start straight ahead and level.

- **`gun_turn`:** the fork on top of the tripod's post. It turns about the upright post.
- **`gun`:** the gun in that fork. It tips about the pin through the fork. The ammunition box on its right goes with it.
- **`gun_muzzle`:** an empty point at the end of the barrel, where shots leave.

The tripod, table and wall don't move.

## Damage

| Rule | Value | State |
|---|---|---|
| Health | 500, against about 1,000 for a tank | Proposed |
| Rifles and machine guns | Almost no damage to the nest. From the front the wall stops three quarters of what is fired at the gunner | Proposed |
| Weak point | From behind there is no wall, so he has no cover | Proposed |
| Grenades, tank guns and anti-tank missiles | Normal damage to the nest and the gunner | Proposed |
| Demolition charge | Destroys it | Proposed |
| Repair | An engineer team brings it from half to full health in about 12 seconds | Proposed |
| When it is destroyed | The gunner is lost. What is left can be walked over at once | Proposed |

## Sound

In the battle. We have no free recording of these, so the nearest one we have plays. All Proposed.

| Sound | What you hear |
|---|---|
| Heavy machine gun | A real AK-47 slowed down. A Kord is much heavier: this one needs a better recording |

## Still to do

- A gunner with his hands on the gun
- Firing, tracers, smoke, and cases flying out
- The belt feeding through the gun
- Damaged, destroyed and half-built versions
