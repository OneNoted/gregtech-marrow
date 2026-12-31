# How it works inside

The mod is one Blood package. Every file in the root belongs to it, and `marrow.blood` names the hooks. Three ideas hold it together.

- **The original's data is data here too.** Materials, forms, items, machines, structures and recipes stand in tables (`*_table.blood`). Rules turn them into what the game wants: a material and the form `plate` make an item, its model, its tags, its name in six languages and its recipes.
- **One plant holds every machine.** `Plant` in `plant.blood` keeps all machines of a world in one list and moves them once a tick. A machine is a `Machine`, and what its kind can do is a `Rig`. No machine has a class of its own.
- **The server decides, the client draws.** A window gets a `View` as bytes and sends back what was pressed.

## Where to look

| Question | Files |
|---|---|
| What is there? | `material.blood`, `form.blood`, `parts.blood`, `rigs.blood` |
| How does it become items, models, tags and texts? | `content.blood`, `builder.blood`, `looks.blood`, `names.blood`, `tips.blood` |
| How does it reach the world? | `world.blood`, `veins.blood`, `rocks.blood`, `blobs.blood`, `trees.blood` |
| What does a single machine do in a tick? | `drives.blood`, `work.blood`, `electric.blood`, `boilers.blood`, `field.blood`, `miner.blood` |
| What does a multiblock do in a tick? | `assembly.blood`, `patterns.blood`, `batches.blood`, `grid.blood`, and one file for each special one, such as `turbines.blood`, `fusion.blood` or `knowledge.blood` for the assembly line |
| How do things get from one place to another? | `cables.blood`, `pipes.blood`, `item_pipes.blood`, `cover_transfer.blood`, `doors.blood` |
| How are recipes found? | `machine_search.blood`, `machine_load.blood`, `drafts.blood` |
| What happens on a click? | `hooks.blood`, `yard.blood`, `handles.blood`, `abilities.blood`, `ports.blood` |
| What does a player see? | `views.blood`, `viewers.blood`, `window.blood`, `panels.blood`, `outlines.blood`, `showcase.blood`, `paint.blood` |
| How is it saved? | `saves.blood`, `cover_saves.blood` |

[Items that do something](items.md) has its own page.

## A quiet world costs nothing

A machine with nothing to do goes to sleep and leaves the list of the ones that run. A neighbour that changes, an item that arrives or a window that opens wakes it (`Plant.wake`). A tick in which nothing happens allocates no memory, and the tests count.

## Electricity

Energy moves in whole packets of one voltage, as in the original. Each cable that receives energy keeps a tree of the cables behind it and its destinations in order of distance. A change in the network throws the affected trees away. A packet on an insulated line with a single source needs only the destination, the total loss and the weakest cable. Several sources, too much current, too much voltage and bare lossy wire are counted cable by cable, because there somebody can get hurt.

Overclocking follows the original without its chance bonus: a higher tier makes a recipe faster and leaves its chances alone.

## Multiblocks

`pattern_table.blood` holds the 71 shapes. A row has the names of the controllers, three axes, the place of the controller, the layers and a legend. A plus allows the mirror image, spaces separate layers, slashes separate rows, and a range in front of a layer says how often it may repeat. A choice in the legend is a block, an `@group`, `self`, `air` or `any`, with up to five numbers: least and most in total, least and most in a layer, and how many the preview shows.

A change near a structure marks its controller. The next tick reads the whole box once and compares it. A missing chunk only pauses the work. A wrong block ends it, and the title of the controller's window names the first wrong place.

A hatch in a finished structure wears the casing of its controller. The server sends each player the coat of the machines around them, and the client swaps the textures.

## Recipes

A rule makes a recipe for every material it fits:

```text
packer/package_%_small_dust|dust|10|12|#small_dust*4 @1|dust
```

The packer takes four small dusts of a material that has dust and a circuit set to 1, and makes one dust in 10 ticks at 12 EU/t. The columns are path, what the material must have, ticks, EU/t, inputs, outputs and an optional category. The rules stand in `machine_rules.blood`, `hand_table.blood` and the `machine_*.blood` files beside them.

| Word | Meaning |
|---|---|
| `%`, `rod*2`, `#plate` | the name of the material, two of its rods, anything in the tag of its plates |
| `ingot~`, `*units`, `*volume` | the ingot without magnetism, the units in a block, the volume of a block in mB |
| `~gtceu:tin*144`, `~#c:water*1000` | a fluid or a fluid tag with its amount in mB |
| `!gtceu:ball_casting_mold`, `@2` | a mold or a circuit that stays in the machine |
| `by1*yield?3333/9999` | the second byproduct of an ore, times the ore's yield, with its chance |

What no rule covers stands in `machine_table.blood`, one line per recipe. The build writes everything into `assets/gtceu/data/machine_recipes.bin`, 52 bytes per recipe and 27 per ingredient, so nothing has to be parsed when a world opens. The search walks an index by ingredient with the rare ones first, and never allocates.

A few recipes depend on what lies in the machine: the metal of a worn tool, the contents of a bucket, the name on a mold. `drafts.blood` makes those when nothing else fits. A machine halfway through a draft saves the whole row, because the item it came from is already gone.

`recipe_graph.blood` writes the machine recipes into the recipe graph of the pack, where JEI finds them. A kind of recipe is shown under the machine that runs it, and a circuit shows its number as an amount.

## The scripts

The tables were made from the running original: a small addon wrote down what it had registered, and `tools/*.ts` turned that into rows. They are only needed for a new version of the original. Run one with [Bun](https://bun.sh) and no arguments to see what it wants.
