# Russian Anti-Tank Post: unit rules

Read [AGENTS.md](../../../AGENTS.md) first. This file covers what is specific to this building.

**Status:** the model is waiting for approval. In the battle it comes with a Kornet team inside, and one man of it fires the missiles. The owner asked for an anti-tank building on 2026-12-26. Everything else here is a starting point.

## Building

| Rule | Value | State |
|---|---|---|
| Role | Stops tanks and other vehicles | Decided |
| Weapon | Two Kornet missiles in their containers on one mount | Proposed |
| Weapon size | The container is 1.21 m long, as published. How thick it is has no source, so that is our estimate | Proposed |
| Built by | Engineers | Decided |
| Colour | Olive green | Decided |
| Shape | A ring of sloped concrete blocks with earth against its foot, and a concrete roof over the spare missiles | Proposed |
| Size on the map | 6.7 by 6.8 metres. The wall is about 1.2 m high | Proposed |
| Comes with | A Kornet team, already inside. It is a normal team: it can leave, and another squad can take its place | Proposed |
| Cost and time | 1,000: 500 for the post and 500 for the team. 15 seconds for one engineer team | Proposed |
| With 100 units already | The post comes without its team | Proposed |
| How many | Up to 4 for each player | Proposed |
| First-person view | None for now | Proposed |

## Who fires it

| Rule | Value | State |
|---|---|---|
| Gunner | It needs a soldier inside to fire. An empty post does nothing | Proposed |
| Why | Bases have no guns that work by themselves, so matches don't last for hours | Decided |
| If the gunner dies | It is silent until another man takes over, 2 seconds later at the earliest | Proposed |

## What it hits

| Target | Effect | State |
|---|---|---|
| Tanks | 400 damage before armour. A tank in front of it lasts about 4 missiles, or 23 seconds | Proposed |
| Light vehicles | 500 damage | Proposed |
| Buildings | 130 damage | Proposed |
| Soldiers | None: they are what beats it | Proposed |
| Aircraft | None | Proposed |

## The weapon

| Item | Value | State |
|---|---|---|
| Range in the game | 400 m, against 370 m for a missile team and 360 m for a tank. The real one reaches 5,500 m | Proposed |
| Ready to fire | 2 missiles, 4 seconds apart | Proposed |
| Reload | 12 seconds for both | Proposed |
| Turns | 60 degrees to each side. It can't fire behind itself | Proposed |
| Tips | 6 degrees down to 20 degrees up | Proposed |

Both sides' posts are equally strong, whatever the real missiles do.

## Moving parts

Two hinges, one on the other. Both start straight ahead and level.

- **`gun_turn`:** the deck, shield and sight on top of the column.
- **`gun`:** the two missiles in their cradle. They tip about the pin through the arms.
- **`gun_muzzle`:** an empty point ahead of the containers, where missiles leave.

## Damage

| Rule | Value | State |
|---|---|---|
| Health | 600, against about 1,000 for a tank | Proposed |
| Rifles and machine guns | From the front the wall stops three quarters of what is fired at the gunner | Proposed |
| Weak point | From behind there is no wall, so he has no cover | Proposed |
| When it is destroyed | The gunner is lost. What is left can be walked over at once | Proposed |

## Surface pictures

The fine detail comes from grey pictures in `assets/surfaces/`, made with an AI image tool and recorded in `surfaces.json`. The armour paint and the earth were made for this building.

## Sound

In the battle. We have no free recording of these, so the nearest one we have plays. All Proposed.

| Sound | What you hear |
|---|---|
| Kornet missiles | A real rocket launch. Its page doesn't say which |

## Still to do

- A gunner with his hands on the sight
- Containers that are empty after firing, and a reload that shows
- Damaged, destroyed and half-built versions
