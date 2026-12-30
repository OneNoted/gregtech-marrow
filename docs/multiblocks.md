# Multiblocks

## Pattern data

Run `bun tools/patterns.ts /path/to/patterns.jsonl pattern_table.blood` with the 7.5.3 dump. The first table gives the members of each named ability or block group. The second holds the 71 shapes. Each row has the controller names, three relative axes, controller coordinates, layers and legend. A plus allows mirroring. Spaces separate layers, slashes separate rows and a range before a layer sets its repeat count. Letters refer to the legend. A semicolon separates entries for different controllers in the same row.

A choice names a block, an @group, self, air or any. Five optional numbers give minimum and maximum totals, minimum and maximum per layer, and preview count. Equal choices share counters across letters. A preview count never limits a match. Wildcards are omitted from the plan.

## Runtime

A change marks the controller once. The next plant tick reads the bounding box for both mirror settings and all lengths in one call. A missing chunk suspends the job. A broken required cell disconnects the parts and discards the active job. Hover the title of a failed controller to see the first mismatch. A reload restores the job and inventories, then rebuilds links from the world.

The pile measures its walls and floor in a separate scan. It accepts matches, matchboxes, flint and steel, and fire charges. A matchbox gives paper after 16 uses. The two fluid lighters only work in creative mode until the mod has a fuel handler for them. The cleanroom, assembly line and computation array have their reference layouts only. Add variable rooms next to the pile scan in `Plant.examine`. Check part orientation, order and component combinations before committing links in `Plant.attach`. Later controllers still need their own work logic.

`Plant.batch_inputs` reads part inventories in plan order. Partition these handlers here for distinct buses. `Plant.batch_order` applies parallelism and capacity checks. Add voltage and overclock rules there and draw power in `Plant.run_batch`. The current buffers cover the steam machines. The steam oven also asks the world for cooking recipes and saves the result with the batch. Manual maintenance hatches consume tape from their slot or use the repair button to search the player's inventory.

## Checks

Run `gtest multiblock_tests.blood -k multiblock --show-output`. The timing test separates matching a prepared grid from refreshing a formed structure in SimHost. The oven test times the batch and the whole plant separately. These are native test timings without a game client. On this checkout the mega blast furnace took 39.6 microseconds to match and 347 microseconds to refresh. The oven took 37 nanoseconds per batch tick and 4.43 microseconds per plant tick with all bus slots occupied. The batch ran 1,000 ticks without allocating. The test fills output slots to 62 so eight results will fit.

The lab scenes are `primitives` and `production` in `weigh/multi_steps.py`. They build the structures in a disposable world. Each scene clears the player inventory and drops there.

## Presentation

A hatch in a finished multiblock wears the casing of its controller. The server sends each player the coat of every nearby machine: its paint, its kind, the controller it belongs to, and whether it sits in the firebox row. The client gives these to `Gpu.set_block_materials`, which swaps only the hull textures and keeps the picture of the hatch on top. In boilers and the steam oven, the row below the controller takes the look of the firebox. Coke oven hatches keep their own look. See `outfits.blood` and `paint.blood`.

Coils, fireboxes, engine intakes and other blocks that can glow do so while the controller works. The cells are collected when the structure forms. The changes the mod makes itself are remembered in `Structures.own`, so they do not cause another look at the whole structure.

`showcase.blood` draws the lava in the primitive blast furnace, the fluid in the large mixer and chemical bath, and what super chests and tanks hold.

