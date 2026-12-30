# What "complete" means

The measure is GregTech CEu Modern 7.5.3 for Minecraft 1.20.1, commit `91a79b8a`. The port is complete when a player can start with bare hands, reach UV and fusion, and never meets something the original has and this one lacks. This is an unofficial port, not made or endorsed by the GregTechCEu team.

The numbers come from the running original, not from its source.

| What | Original | Here |
|---|---:|---:|
| Items | 8,808 | 8,808 |
| Blocks | 3,920 | 3,920 |
| Fluids of its own | 435 | 435 |
| Recipes by hand and in furnaces | 10,783 | 10,783 |
| [Machine recipes by unique ID](docs/spec/recipes-machine.md) | 27,741 | 27,741 |
| Kinds of machine recipes | 56 | 56 |
| Machines as blocks | 829 in 220 families | 829 |
| Covers | 67 | 67 |
| Sounds | 39 | 39 |
| Names and tooltips, in six languages | 8,808 | 8,808 |

## Ages

An age is done when it can be played from its first item to its last one in survival, its recipes are the same as the original's one by one, and saving, loading and breaking lose nothing.

In the played part the ores were handed out instead of mined, and travelling and waiting were sped up. For the ages not yet played: each of the 49 multiblocks with recipes runs one in the tests. Boilers, blast furnace, turbine, laser, cleanroom, assembly line and fusion reactor have also run in the game on a separate server. A calculation from the raw materials of the world reaches every item the original has a way to make.

| Age | What it brings | State |
|---|---|---|
| 1. Stone | Materials and their forms, ores in the world, rubber trees, stones, hand tools, armour | done |
| 2. Steam | Fluids and buckets, coke oven, primitive blast furnace, charcoal pile, primitive pump, boilers, steam machines, steam oven and grinder, large boilers, drums, crates, tanks, fluid pipes | done, played from bare hands |
| 3. Low voltage | Cables with loss and fire, item pipes, covers, every single electric machine in all its tiers, generators, batteries, transformers, electric tools, buses and hatches, electric blast furnace, super chests and tanks | done, played from bare hands to the first aluminium |
| 4. Medium to extreme voltage | Oil and its refining, distillation tower, cracker, pyrolyse oven, vacuum freezer, large chemical reactor, turbines, engines, cleanroom, miners and drilling rigs, power substation, hazards, powered armour | everything works, played up to the first MV machine, the rest not yet in survival |
| 5. Insane voltage | Assembly line, research and data, the large machines, lasers, active transformer | everything works, not yet played in survival |
| 6. Ludicrous to ultimate voltage | Fusion, computation array, central monitor, the last batteries and armour | everything works, not yet played in survival |
| 7. The comparison | Every item, block, recipe, number and rule against the original, speed, all languages | items, blocks, recipes and numbers are compared, the rules went through three reviews |

## On purpose not here

- Bindings to other mods: Applied Energistics (its hatches and buses), KubeJS, map mods, Create, ComputerCraft, FTB. There is nothing on Marrow to bind to.
- The original's own recipe browser pages. Recipes are shown through JEI on Marrow.
- The Forge parts of the original that only its addons use.

## Still different

- A powered tool in the crafting grid loses durability like a hand tool. It should pay with its charge (Marrow issue 4088).
- A tool made in an autocrafter starts without the charge of its power unit, because nobody is there to hand it over.
- A monitor knows 43 of the 48 words of the original's little language. `cmd` runs commands in the name of a player, `nbt` and `blockNbt` read data that looks different here, `module` and `setImage` need the item slots of a monitor group. A group has one slot, for the data stick that names its target.
- A `quad` on a monitor has one colour, the mean of its four corners.
- Coils, glass, casings and lamps do not join their textures with their neighbours (Marrow issue 4092).
- Capes, as Marrow has no way to give a player one.
- A hatch in a burning firebox shows no fire of its own.

## Different on purpose

- A super chest that is broken without the right tool, or by an explosion, still drops itself with everything in it. In the original its contents are gone.
- Vanilla crafting trims empty borders and mirrors shaped recipes. Twelve mold recipes use the reusable brick form to keep all 36 casting and extruder molds distinct. To split one dust into nine tiny piles, put the form beside it. One dust alone gives four small piles. A regular or universal fluid cell alone switches type. The form beside it empties the cell instead. Eight hazard signs use the form to distinguish mirrored layouts. Put it at top left for acid, magic, antimatter, high temperature, void, turret and high pressure, and top right for frost. See [the guide](docs/playing.md#rubber-and-circuits). Marrow issue 4094 asks for a recipe with exact places, then the form can go.
- The original's veins are laid out with other random numbers, so the same seed gives other veins of the same kinds.
- The simulation works differently inside. The results must be the same.
- A potion in a tank is a fluid of its own for each kind, named after the potion. The original has one potion fluid with the kind in its data.
- What the original does with things in a bag every tick is done here every tenth tick with ten times the amount.
