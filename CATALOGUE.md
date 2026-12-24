# What we already have

Look here **before** bringing in or generating anything new. **Don't edit this file:** it is written by `npm run sources`, and its picture sheets by `npm run pictures`. Where each outside asset came from, and its licence, is in [ASSETS.md](ASSETS.md).

## Buildings and landmarks made from model files

One model each, ready to place again anywhere on the map with a line in `core/map/land.js`.

|  | Piece | Size | Triangles | Used in |
|---|---|---|---|---|
|  | Shelled city hall<br>`city-hall` | 44.8 × 43.9 × 38.3 m | 20,000 | [the LA map](https://fishy-games.github.io/Generals/la.html#city-hall) |
| <img src="docs/collapsed-house.jpg" width="160">  | Collapsed house<br>`collapsed-house` | 10.5 × 10.4 × 4.3 m | 20,000 | [the map](https://fishy-games.github.io/Generals/map.html#collapsed-house) |
|  | Abandoned roadside diner<br>`diner` | 14.0 × 12.8 × 11.3 m | 20,000 | [the LA map](https://fishy-games.github.io/Generals/la.html#diner) |
|  | Abandoned movie palace<br>`movie-palace` | 18.8 × 48.0 × 19.4 m | 20,000 | [the LA map](https://fishy-games.github.io/Generals/la.html#movie-palace) |
|  | Shelled observatory<br>`observatory` | 47.0 × 22.6 × 24.1 m | 20,000 | [the LA map](https://fishy-games.github.io/Generals/la.html#observatory) |
| <img src="docs/petrol-station.jpg" width="160">  | Shelled petrol station<br>`petrol-station` | 10.7 × 12.5 × 5.0 m | 20,000 | [the map](https://fishy-games.github.io/Generals/map.html#petrol-station) |
| <img src="docs/shelled-house.jpg" width="160">  | Shelled two storey house<br>`shelled-house` | 8.1 × 9.0 × 7.3 m | 20,000 | [the map](https://fishy-games.github.io/Generals/map.html#shelled-house) |
|  | Shelled railway station<br>`union-station` | 68.0 × 22.0 × 30.3 m | 20,000 | [the LA map](https://fishy-games.github.io/Generals/la.html#union-station) |
| <img src="docs/burnt-bus.jpg" width="160">  | Burnt-out city bus<br>`burnt-bus` | 9.5 × 3.0 × 3.1 m | 20,000 | [the map](https://fishy-games.github.io/Generals/map.html#burnt-bus) |
| <img src="docs/burnt-car.jpg" width="160">  | Burnt-out saloon car<br>`burnt-car` | 4.5 × 1.8 × 1.8 m | 20,000 | [the map](https://fishy-games.github.io/Generals/map.html#burnt-car) |
| <img src="docs/market-stall.jpg" width="160">  | Wrecked market stall<br>`market-stall` | 3.2 × 2.3 × 2.9 m | 20,000 | [the map](https://fishy-games.github.io/Generals/map.html#market-stall) |
| <img src="docs/rubble-heap.jpg" width="160">  | Heap of demolition rubble<br>`rubble-heap` | 6.0 × 5.7 × 2.4 m | 20,000 | [the map](https://fishy-games.github.io/Generals/map.html#rubble-heap) |
|  | Ruined wall corner<br>`ruined-wall` | 2.1 × 2.2 × 2.3 m | 20,000 | the unit viewer |
| <img src="docs/stone-well.jpg" width="160">  | Old village well<br>`stone-well` | 2.1 × 2.0 × 2.9 m | 20,000 | [the map](https://fishy-games.github.io/Generals/map.html#stone-well) |
|  | Burnt-out pickup truck<br>`truck-wreck` | 5.2 × 2.0 × 2.0 m | 20,000 | the unit viewer |
| <img src="docs/water-tower.jpg" width="160">  | Toppled water tower<br>`water-tower` | 3.4 × 10.0 × 3.9 m | 20,000 | [the map](https://fishy-games.github.io/Generals/map.html#water-tower) |

## Town buildings built in code

In `core/map/buildings-types.js`. Each comes in three states: normal, damaged and ruined.

| Type | On the map now |
|---|---|
| Houses | 7: normal, ruined, damaged |
| Shop with shutters | 2: damaged, ruined |
| Block of flats | 2: ruined, damaged |
| Garage | 1: normal |
| Warehouse | 1: damaged |
| School | 1: ruined |
| Farmhouse | 1: damaged |
| Barn | 1: normal |

## Street pieces

![Every street piece, with its name and size](docs/catalogue/street.jpg)

**Modelled in code** (`core/map/clutter-shapes.js`): Sandbag, Concrete building block, Lump of broken concrete, Flat lump of broken plaster, Lump of broken brickwork, Broken piece of floor slab, Bent reinforcing bars, Wooden pallet, Corrugated iron sheet, Rusty corrugated iron sheet, Steel tank trap, Wooden power pole, Street lamp, Wooden fence panel, Loose plank, Steel post, Bare wheel rim.

**From outside, free** (`assets/map/clutter/pieces.glb`): [Concrete road barrier](https://polyhaven.com/a/concrete_road_barrier), [Concrete road barrier 02](https://polyhaven.com/a/concrete_road_barrier_02), [Barrel 01](https://polyhaven.com/a/Barrel_01), [Barrel 02](https://polyhaven.com/a/Barrel_02), [Barrel 03](https://polyhaven.com/a/barrel_03), [Old tyre](https://polyhaven.com/a/old_tyre), [Wooden crate 01](https://polyhaven.com/a/wooden_crate_01), [Old military crate](https://polyhaven.com/a/old_military_crate), [Wooden military crate](https://polyhaven.com/a/wooden_military_crate), [Ammo box](https://polyhaven.com/a/ammo_box), [Metal jerrycan green](https://polyhaven.com/a/metal_jerrycan_green), [Cement bag](https://polyhaven.com/a/cement_bag), [Metal trash can](https://polyhaven.com/a/metal_trash_can), [Trashbag](https://polyhaven.com/a/trashbag), [Plastic monobloc chair 01](https://polyhaven.com/a/plastic_monobloc_chair_01), [Wooden ladder 02](https://polyhaven.com/a/wooden_ladder_02), [Cardboard box 01](https://polyhaven.com/a/cardboard_box_01), [Propane tank](https://polyhaven.com/a/propane_tank), [Plastic crate 02](https://polyhaven.com/a/plastic_crate_02), [Painted wooden table](https://polyhaven.com/a/painted_wooden_table), [Sofa 01](https://polyhaven.com/a/Sofa_01), [Electric stove](https://polyhaven.com/a/electric_stove), [Planter pot clay](https://polyhaven.com/a/planter_pot_clay).

Every one of these is already used on the map.

## Plants, trees and dead wood

![Every plant, with its name and size](docs/catalogue/plants.jpg)

In `assets/map/plants/`: [Island tree 02](https://polyhaven.com/a/island_tree_02), [Jacaranda tree](https://polyhaven.com/a/jacaranda_tree), [Pine sapling small](https://polyhaven.com/a/pine_sapling_small), [Wild rooibos bush](https://polyhaven.com/a/wild_rooibos_bush), [Searsia burchellii](https://polyhaven.com/a/searsia_burchellii), [Searsia lucida](https://polyhaven.com/a/searsia_lucida), [Grass medium 01](https://polyhaven.com/a/grass_medium_01), [Grass medium 02](https://polyhaven.com/a/grass_medium_02), [Shrub 03](https://polyhaven.com/a/shrub_03), [Nettle plant](https://polyhaven.com/a/nettle_plant), [Weed plant 02](https://polyhaven.com/a/weed_plant_02), [Shrub 04](https://polyhaven.com/a/shrub_04), [Dead tree trunk](https://polyhaven.com/a/dead_tree_trunk), [Dead tree trunk 02](https://polyhaven.com/a/dead_tree_trunk_02), [Dry branches medium 01](https://polyhaven.com/a/dry_branches_medium_01), [Tree stump 01](https://polyhaven.com/a/tree_stump_01). The olive, cypress and other trees on the map are made from these parts.

## Surfaces

![Every surface, with its name and where it is used](docs/catalogue/surfaces.jpg)

**Ground:** [Ground 073](https://ambientcg.com/view?id=Ground073), [Ground 103](https://ambientcg.com/view?id=Ground103), [Ground 062s](https://ambientcg.com/view?id=Ground062S), [Ground 108](https://ambientcg.com/view?id=Ground108), [Burned ground 01](https://polyhaven.com/a/burned_ground_01), [Rock face 03](https://polyhaven.com/a/rock_face_03).

**Walls, roofs and floors:** [Concrete wall 003](https://polyhaven.com/a/concrete_wall_003), [Damaged plaster](https://polyhaven.com/a/damaged_plaster), [Dirty concrete](https://polyhaven.com/a/dirty_concrete), [Painted plaster wall](https://polyhaven.com/a/painted_plaster_wall), [Brick wall 006](https://polyhaven.com/a/brick_wall_006), [Concrete block wall](https://polyhaven.com/a/concrete_block_wall), [Floor tiles 08](https://polyhaven.com/a/floor_tiles_08), [Gravel concrete](https://polyhaven.com/a/gravel_concrete), [Concrete debris](https://polyhaven.com/a/concrete_debris), [Clay roof tiles 02](https://polyhaven.com/a/clay_roof_tiles_02), [Worn corrugated iron](https://polyhaven.com/a/worn_corrugated_iron), [Rusty metal 04](https://polyhaven.com/a/rusty_metal_04), [Rusty metal shutter](https://polyhaven.com/a/rusty_metal_shutter), [Weathered planks](https://polyhaven.com/a/weathered_planks), [Distressed painted planks](https://polyhaven.com/a/distressed_painted_planks), [Concrete floor damaged 01](https://polyhaven.com/a/concrete_floor_damaged_01), [Old stone wall](https://polyhaven.com/a/old_stone_wall).

**On small pieces:** [Modular electricity poles](https://polyhaven.com/a/modular_electricity_poles), [Worn plaster wall](https://polyhaven.com/a/worn_plaster_wall), [Rubble](https://polyhaven.com/a/rubble), [Hessian 230](https://polyhaven.com/a/hessian_230), [Old planks 02](https://polyhaven.com/a/old_planks_02), [Rusty corrugated iron](https://polyhaven.com/a/rusty_corrugated_iron), [Worn corrugated iron](https://polyhaven.com/a/worn_corrugated_iron), [White sandstone bricks](https://polyhaven.com/a/white_sandstone_bricks), [Concrete wall 008](https://polyhaven.com/a/concrete_wall_008), [Rusty metal 04](https://polyhaven.com/a/rusty_metal_04), [Rough linen](https://polyhaven.com/a/rough_linen), [Cracked concrete](https://polyhaven.com/a/cracked_concrete), [Concrete debris](https://polyhaven.com/a/concrete_debris).

## Military base pieces built in code

In `core/base.js`, for buildings that players use. Call one by the name in the middle column.

| Piece | Name in code | What it is |
|---|---|---|
| Wall | `wall` | A wall L long with bolted panels on the outside. holes: openings. pitch: panel width. rows: heights of the level joints |
| Frame | `frame` | Frame round an opening |
| Door | `door` | One-piece steel door for people, shut, in its frame. Stands on y=0 |
| Bulkhead | `bulkhead` | Round-cornered wall lamp behind a wire guard |
| Window unit | `windowUnit` | Window with thick dark glass. bars: upright bars across it. shutter: armoured plate propped open above |
| Louvre | `louvre` | Slatted air vent |
| Stairs | `stairs` | Steel stairs that climb along +x from the origin. Returns the height gained |
| Railing | `railing` | Railing 1.1 m high along a list of floor points, with a middle rail and a kick plate |
| Ladder | `ladder` | Ladder standing out from a wall, with a safety cage from cage metres up |
| Basket wall | `basketWall` | Earth-filled wire baskets lined with cloth. n cells along x, centred. 1.37 m high and 1.06 m deep by default, as sold |
| Sandbags | `sandbags` | Sandbags laid like bricks along a path of [x,z] points, rows high |
| Blast wall | `blastWall` | Tall cast concrete wall unit with a wide foot, w along x |
| Bollard | `bollard` |  |
| Lattice | `lattice` | Three-sided lattice mast. s0,s1: width at the bottom and the top |
| Whip | `whip` |  |
| Dish | `dish` | Dish that faces +x, centred on the origin, with its feed on three struts |
| Radome | `radome` | Weather cover for a dish: a ball made of flat triangular panels with dark seams, cut flat at the bottom |
| Ac unit | `acUnit` | Air-conditioning unit, 1.1 x 0.95 x 0.8 m, standing on y=0. Grille on +z, fan on top |
| Generator | `generator` | Field generator 2.9 m long, 1.1 m wide, 1.6 m high on a skid. Control panel on +z |
| Floodlight | `floodlight` | Two floodlights on a pole, facing +x |
| Camo net | `camoNet` | Camouflage net: strips of cloth tied over cord, following f(u,v). mats: the cloth colours |
| Flag | `flag` | Flag streaming from a pole towards -x. bands(u,v) gives the colour at u along and v up |
| Crate | `crate` |  |
| Jerry can | `jerryCan` |  |
| Drum | `drum` |  |
| Barrel | `barrel` |  |
| Shelves | `shelves` | Open steel shelves along x with stores on them, backs at z=0 |
| Workbench | `workbench` |  |
| Tools | `tools` |  |
| Tyre | `tyre` |  |
| Striplight | `striplight` | Strip lamp under a ceiling, along x |
| Shelter | `shelter` |  |
| Beam | `beam` | Flat bar from a to c, w wide and d deep, its depth turned towards out |
| Cast | `cast` | Sloped cast wall block between two level outlines (same number of points), poured in lifts that leave level joints |
| Embrasure | `embrasure` | Observation slit in a thick stepped surround, on a wall |
| Fence panel | `fencePanel` | Cast fence panel with rows of raised diamonds, w along x |
| Tooth | `tooth` | Concrete pyramid that stops tanks |
| Turf | `turf` | Blades of dry grass on a bank of earth, following f(u,v) |
| Arch shed | `archShed` | Curved corrugated steel shelter, r high, L long on x, open at both ends |

## Units

Listed so their parts can be reused through `core/`, never copied from one unit to another.

- **USA:** [M1A2 Abrams](assets/usa/m1a2-abrams), [M2A3 Bradley](assets/usa/m2-bradley), [Stryker SHORAD](assets/usa/stryker-shorad), [AH-64E Apache](assets/usa/ah-64-apache), [UH-60M Black Hawk](assets/usa/uh-60-black-hawk), [F-22A Raptor](assets/usa/f-22-raptor), [MQ-9 Reaper](assets/usa/mq-9-reaper), [Army Ranger](assets/usa/army-ranger), [M249 Machine Gun Team](assets/usa/m249-team), [Javelin Team](assets/usa/javelin-team), [Sniper](assets/usa/sniper), [Combat Engineer](assets/usa/combat-engineer), [Combat Medic](assets/usa/combat-medic)
- **Russia:** [T-90M](assets/russia/t-90m), [BMP-3](assets/russia/bmp-3), [Ka-52 Alligator](assets/russia/ka-52), [Pantsir-S1](assets/russia/pantsir-s1), [Motor Rifleman](assets/russia/motor-rifleman), [PKP Machine Gun Team](assets/russia/pkp-team), [Kornet Team](assets/russia/kornet-team), [SVDM Sniper](assets/russia/svdm-sniper), [Sapper](assets/russia/sapper), [Field Medic](assets/russia/field-medic)
