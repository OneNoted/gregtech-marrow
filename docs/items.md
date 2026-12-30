# Items that do something

What an item remembers lives in components of its stack. Every component is written with `Stack.mark` or `Stack.note` and read with `component_read` or `component_bytes`.

| Component | Holds | On |
|---|---|---|
| `gtceu:charge`, `gtceu:capacity` | EU as 64 bits. The capacity only when it differs from the item's own | everything in `CELLS` (`batteries.blood`) |
| `gtceu:active` | 1 while switched on | batteries that charge the bag, magnets, nano saber |
| `gtceu:mode` | one number | which filter a magnet uses |
| `gtceu:uses` | uses left | spray cans, matchbox |
| `gtceu:open` | 1 while the lid is open | lighters |
| `gtceu:fluid` | fluid and amount | cells, lighters, the fuel jetpack |
| `gtceu:area` | columns, rows, layers to each side | powered tools that dig an area |
| `gtceu:circuit` | the setting, 1 to 32. No component means 0 | programmed circuit |
| `gtceu:filter` | the whole setup of a filter | filters and magnets |
| `gtceu:card` | settings and covers of a machine | machine memory card |
| `gtceu:facade` | the name of a block | facades |
| `gtceu:suit` | one bit each for engine off, hover, sharing, night vision, step assist off, leaping | powered armour |

Two of them hold stacks (`filter`, `card`). A stack inside a component keeps its own components as bytes, because the numbers the game gives them change with every start (`put_metas`, `take_metas`).

## One walk through every bag

`Mod.mind_pockets` looks into every bag once in 10 ticks, each player on another tick. It charges tools from batteries that are switched on, pulls items to magnets, burns the nano saber's charge and minds the suit. What the original does every tick is done here ten times as much every tenth tick, which costs a tenth and writes a tenth of the stacks.

## Windows of things in the hand

A window that only shows and sets one value opens with one byte (`open_sheet`): the area of a tool, the setting of a circuit. The client draws it from the stack it holds and asks for the change. Filters and magnets use the window of a filter cover: the viewer has the face `IN_HAND` instead of the face of a machine.

## The terminal

`Pattern.gaps` lists the empty cells of a structure with the blocks that may go there, in the order of the original: first what a layer still needs, then what the whole structure still needs, then anything that fits. `Mod.build_up` takes them from the bag, prefers a kind it has already used (so that coils stay equal) and turns machines to the outside.

## Prospector

One chunk a tick is read from a snapshot (`Mod.look_under`), section by section from the top. A section without an ore in its palette is skipped. The client gets for every column which ores it holds and how many, and paints them into a texture. The topmost ore gives the colour.

## Portable scanner

`Mod.scan` gathers lines for the block, the machine, its power, its work and the ground, and sends them only when the scanner can pay: 500 EU for every filled tank, 500 for a machine that makes noise, 400 for one that works on recipes.

## Facades

An iron plate and any block without a block entity make six facades of it. The cover keeps the state of the block in `channel`, worked out again when a world loads, and is drawn as a plate one sixteenth thick with the model of the block.

## Powered armour

The numbers stand in three tables in `suits.blood`. Armour points change when the charge falls below one use, so `Battery.fill` rewrites them at that point.

Flight belongs to the client, because the game lets the client decide where its player is. `Mod.fly` changes the speed every tick with the formula of the original and tells the server only when flying starts, stops or becomes fast. The server takes the energy, lets the player float and answers when the charge ends. Falls, fire and hits come through `on_combat_damage`.

A step of one block, faster floors and digging in the air without a penalty are attributes and traits of the player, set only when they change.

## Ordinary ores

The original removes the ores of the game itself. `clear_old_ores` in `blobs.blood` replaces their features and the density of the large copper and iron veins with nothing.

## Ordinary recipes

With its default settings the original deletes 85 recipes of the game: blocks packed and unpacked by hand, buckets, bars and chains from bare iron, glass from a furnace, paper, charcoal, TNT. `old_recipes.blood` lists them. A pack cannot delete a recipe, so each one is replaced with a copy of a special recipe the game has anyway (a banner on a shield): nothing is lost, nothing is added, and neither the recipe book nor JEI shows it.

## Treasure

`treasure.blood` holds the nine chests the original adds to. Every stack drawn from the first pool of such a chest is swapped for one of ours with the chance ours have among all entries, which gives the same odds as adding them to the pool.

## The grid and the outlines

With a tool, a cover or a pipe in hand, the face of a machine shows a grid of nine fields. The middle stands for the side you look at, the four edges for the sides next to it, the corners for the far side. A sign in each field says what a click there will do. `hints.blood` works out the signs on the server every four ticks, and only for players who hold something that needs them. `outlines.blood` draws them, so moving the crosshair never waits for the server.

Ordinary blocks that a wrench can turn show the same grid.

The outline of a block takes the colour of its material or voltage. A tool with an area outlines every block it will take.

## Commands

| Command | Right | What it does |
| --- | --- | --- |
| `/gtceu place_vein <vein> [x y z]` | 3 | puts an ore vein into the stone |
| `/medical_condition query [player]` | none, 2 for others | lists illnesses |
| `/medical_condition apply <players> <condition> [amount]` | 2 | adds to an illness |
| `/medical_condition clear [players] [condition]` | 3 | heals |
| `/environmental_hazard place <x y z> <amount>`, `clear <x y z>` | 3 | pollutes or cleans the air of a chunk |


## Hoppers, droppers and other mods

Every machine that holds items, every item pipe and the hatches of a coke oven open one port for items when they are placed (`doors.blood`). Vanilla hoppers, hopper minecarts and droppers reach the machine through it, and so can pipes of other mods. Nothing is polled: the game asks when it wants to move something. An insert goes through `push_items` like the delivery of a conveyor, so covers, filters and pipes count. An extract gives only what lies in output slots and may leave through that side.
