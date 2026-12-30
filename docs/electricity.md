# Electricity

The plant sends whole packets and shares the receiving limit across faces. A transformer starts with high voltage on the front. The screwdriver switches direction as in the original. The soft mallet works as well. A diode cycles through 1, 2, 4, 8 and 16 A. A hull has one ampere in and out and holds 16 packets.

Each entry cable stores a breadth-first tree and destinations in distance order. The first tree also lists the network members. Changes discard the affected trees before slab indices can be reused. A packet within the limits of an insulated or lossless single-source route needs only the destination, total loss and lowest voltage. Multiple sources, excess current, excess voltage and exposed lossy wire require individual cable accounting.

In 7.5.3, CableBlockEntity.incrementAmperage uses the current tick's sum for overload heat. CableBlock.entityInside uses the rolling 20-tick mean for shock damage and skips lossless wires. Insulation.modifyProperties doubles loss for thin bare wire and triples it from quadruple up. Melting insulation exposes bare wire of the same width. Marrow currently queries entities inside the block on delivery. Multiple deliveries in a tick can trigger multiple damage calls.

## Recipe and battery rules

The stock recipe types use ChanceBoostFunction.NONE. A tier change speeds up the recipe but leaves the recorded chance unchanged. Single machines use standard non-perfect overclocking. The LV and MV macerators keep one result, HV keeps three and higher tiers keep four. The scanner's first recorded research recipe needs 480 EU/t, beyond LV and MV.

ElectricItem.charge and discharge both require the supplied tier to reach the item's tier. Combined with the machine's discharge test, a battery in the machine slot supplies power only at the same tier. Lower tiers can be recharged. Charge lives in the stack's gtceu:charge component. The buffer and charger share incoming packets equally among eligible cells. They keep unspent energy and rounding differences in a signed internal store. A buffer can draw one outgoing packet per nonempty external cell, less the whole packets still owed to the store. Its comparator uses only installed charge and capacity.

## Field machines

The fisher checks the five by five pond before starting a catch. It uses the fishing table with one string or the fish-only table with two. Marrow supplies the loot context without the original simulated open-water hook. The collector pulls items horizontally at 0.04 times its tier and takes only what fits. It operates at maximum range without a filter. The breaker waits five ticks per unit of hardness, adjusted for tier, and rolls block loot without a tool.

The pump has a virtual head. It lowers through air every two cycles. It follows connected source blocks up and out before draining the source under the head. This leaves out the original miner pipe block, paths through flowing liquid, and the queue for irregular pools. Each successful cycle costs two packets, even when an EV pump takes two buckets.

Scanner output carries the 64-bit recipe research identifier in the gtceu:research component. The hash is local to this port. Assembly line research checks are still separate work.

The electric miner and the steam miner are the same code in `miner.blood`. It looks at one square layer at a time, takes the ores in it in order, leaves the stone they lay in and lets its pipe down to the last layer it mined. No miner has Fortune: the original passes the number along and never uses it. A screwdriver makes the area smaller while the miner rests, and the drill starts again at the top.

## Powered tools

A powered tool is a row in `tools.blood` with a tier, the hand tool it works like and the head it is made with. Marrow is told that it never wears out. Each use costs 100 EU per point of wear. One use in ten also costs durability, and every use does once the charge is gone. All uses of one tick are settled together on the next one, since Marrow drops the rest of an area as soon as the held stack changes. When the tool breaks, its power unit stays in the hand with what was left in it.

`gtceu:charge` and `gtceu:capacity` are the two numbers on a stack. The capacity is only there when it differs from the usual one, because a power unit takes over the size of the battery it was made from. `gtceu:area` holds the mined area if it was made smaller in the window that opens on sneaking and right-clicking into the air.

## Scope and checks

The table supplies 36 SimpleTiered families, the rock crusher, three generators and the air scrubber. The family test tries real inputs on the lowest and highest usable tiers. It skips air scrubbing because there is no pollution state. The LV and MV scanners have their own rejection test. The furnace test uses an MV input hatch, maintenance, a muffler, iron and oxygen. Other electric patterns share that code but do not have individual production tests. Distillation output still uses the general output hatches without layer selection. Parallel hatches use their maximum. Input buses are pooled.

The scheduled benchmark measures 512 working LV hammers across 1,000 world ticks, including readiness, comparator changes and the shared block-change query. The single-machine world benchmark pays that query once per hammer. The recipe benchmark measures just the work step. The cable benchmark uses 1,000 superconducting wires, one source and an input hatch. The rebuild measurement includes invalidation, route discovery and the first delivery. Bare lossy wire and shared routes have additional per-link work.

Per-second energy counters, FE conversion, weather explosions, quantum storage and environmental hazards are outside this implementation. The dedicated cleanroom, assembly line, fusion, research, large miner, large turbine, engine, power substation and active transformer logic is still needed.
