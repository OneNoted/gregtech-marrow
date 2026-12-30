# Recipes that are not in the table

`machine_table.blood` and the rules hold every recipe the original writes down. A few are worked out from what lies in the machine. `drafts.blood` makes them when nothing else fits:

- The macerator and the arc furnace return the metal of a hand tool, as much as is left of it. Powered tools only count when new, those recipes are in the table.
- The canner empties buckets and fluid cells and fills them with what is in its tank.
- The forming press gives an item the name of the named casting mold beside it.

A draft becomes an ordinary row in the table, found again by the hash of its content. Parts of kind `EXACT` name a stack with all its data, the number is the interned component patch. A machine that is halfway through a draft saves the whole row, because the item it came from is already gone.

The mark on an input tells more than the item: `UNUSED` for something without damage, or the research a data stick carries. `slot_of` reads it from the stack.

# Recipes for others

`recipe_graph.blood` writes all machine recipes into the pack's recipe graph (`MRC2`), next to the ones Marrow reads from the JSON files. Recipe viewers find them there. A recipe kind is shown under the machine that runs it, the lowest electric one or the multiblock of the same name. A circuit shows its number as an amount.
