# DEADLOCK — Map Layouts

## Sunset District (Mediterranean Coastal Town)

Origin: COORDS.sunset = [400, 100, 0]
Playable: ~76x68 | Decorative: ~100x94

Palette: cream, white plaster, sandstone, terracotta, pale yellow, light orange,
  dark oak, turquoise, olive, blue

Layout (north = -z):
- North: Spawn A Villa Court
- Three lanes south:
  1. MARKET STREET (west): striped awnings, fruit/vegetable stalls, carts,
     barrels, hanging signs, flower boxes, shop fronts, recessed doors,
     one enterable shop interior, short flanking alley. Favours knives but
     revolver gets crates/stalls to duck behind.
  2. CENTRAL PLAZA: octagonal stone fountain (circle-able central cover),
     sculpture, patterned paving, raised borders, cafe terrace with wooden
     tables, chairs, umbrellas, flower pots, hanging lanterns, arched passages,
     balconies, terracotta roofs, statue steps.
  3. GARDEN LANE (east): trimmed hedges, small ornamental trees, stone archways,
     villa courtyard, raised flower beds, wooden pergola with vines, benches,
     curved staircase, accessible balcony. Medium range, elevated spots with
     2 counters each.
- South: Marina Court Spawn B
- Connectors: covered alley behind cafe, archways between plaza and garden

Landmarks: fountain, statue steps, cafe terrace, marina, villas

Materials: cream plaster, white plaster, sandstone, terracotta, pale yellow,
  light orange, dark oak, turquoise, olive, blue

## Neon Junction (Futuristic Downtown)

Origin: COORDS.neon = [800, 100, 0]
Playable: ~80x72 | Decorative: ~110x105

Palette: black, charcoal, dark grey, neon cyan, deep purple, magenta,
  electric blue, white light, yellow road markings

Layout:
- North: Spawn A Parking Garage
- Three lanes south:
  1. ARCADE LANE (west): enterable arcade with machines, bright wall patterns,
     vending machines, food stalls, noodle shop, hanging lights, AC units,
     cables, back-alley doors, stairs to elevated walkway.
  2. MAIN CROSSING: roads, pavements, zebra crossings, lane markings,
     traffic lights, street lamps, central island, barriers, illuminated shop
     windows, signs, overhead ads, railings, stationary CITY BUS landmark
     (breaks longest sightline, passable on both sides), taxi rank.
  3. METRO ENTRY (east): sunken underpass 4-5 blocks below street level,
     two entrances plus central connector, tiled walls with stripes, pillars,
     adverts, ticket barriers, benches, signs, utility rooms, ceiling lights,
     safety markings, short sightlines, no unbeatable camp.
- South: Hotel Plaza Spawn B
- Skyline outside: hollow skyscrapers via facade generator (window grids,
  irregular lit windows, ledges, rooftop gear, antennas, vertical light strips,
  giant block-letter signs, varied heights)

Landmarks: city bus, arcade, metro underpass, skyscrapers

Materials: black, charcoal, dark grey, neon cyan, deep purple, magenta,
  electric blue, white light, yellow road markings

## Frostline Facility (Snowy Industrial Research Station)

Origin: COORDS.frost = [1200, 100, 0]
Playable: ~78x76 | Decorative: ~110x110

Palette: snow white, pale blue, metal grey, dark steel, rust orange,
  safety yellow, muted cyan, dark wood

Layout:
- North: Spawn A Loading Bay
- Three lanes south:
  1. CONTAINER YARD (west): red/blue/orange/white containers with corrugated
     detail, doors, locking bars, some open/enterable, some forming short
     tunnels, forklift, snow-covered crates, pallets, cargo ramps, delivery
     truck, snowbanks. No maze.
  2. MAIN REACTOR HALL (central landmark): big cylindrical reactor on circular
     foundation, structural beams, layered rings, cyan energy core, pipes,
     railings, hazard stripes, control panels, raised catwalk with two staircases,
     maintenance platforms, overhead machinery. Blocks spawn-to-spawn view.
     Walkable all the way round. Elevated spots have multiple accesses.
  3. MAINTENANCE TUNNEL (east): tunnel, control room, service door.
- South: Research Lab Spawn B (observation windows, counters, computer stations,
  seating, cabinets, reception desk, wall panels, floor markings, industrial
  lights, glass partitions, utility doors, maintenance passages)

Landmarks: reactor, container yard, maintenance tunnel, research lab

Materials: snow white, pale blue, metal grey, dark steel, rust orange,
  safety yellow, muted cyan, dark wood

## Arena Registry

Each map has arena copies at COORDS.<map> + [0, 0, copyIndex*320].
Default: 1 copy per map (config.arenaCopies).

Arena states: UNBUILT, FREE, RESERVED, IN_USE, MAINTENANCE.
Build state persisted in lobby DB so permanent structures are NEVER rebuilt
between rounds or on reload.
Occupied arenas can never be rebuilt/repaired.

## Mode Scaling

Each map defines per-mode bounds, spawnsA, spawnsB, spectator, center for
modes 1, 2, 3, 4.

Playable size targets:
- 1v1: ~40x40
- 2v2: ~54x52
- 3v3: ~66x62
- 4v4: full arena

Smaller modes close routes with in-world architecture (barricades, shutters,
fences, parked vehicles, locked doors via setMode), always leaving at least
two routes open.

Contact time target: 5-12 s.

Spawns for 2-4 players: spaced 1.5-2 blocks in a short arc facing center,
on solid floor with 2 free air blocks above. Enemy spawns never have line of
sight to each other.
