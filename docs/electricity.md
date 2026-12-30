# Electricity

The plant sends whole packets and shares the receiving limit across faces. A transformer starts with high voltage on the front. The screwdriver switches direction as in the original. The soft mallet works as well. A diode cycles through 1, 2, 4, 8 and 16 A. A hull has one ampere in and out and holds 16 packets.

Each entry cable stores a breadth-first tree and destinations in distance order. The first tree also lists the network members. Changes discard the affected trees before slab indices can be reused. A packet within the limits of an insulated or lossless single-source route needs only the destination, total loss and lowest voltage. Multiple sources, excess current, excess voltage and exposed lossy wire require individual cable accounting.

In 7.5.3, CableBlockEntity.incrementAmperage uses the current tick's sum for overload heat. CableBlock.entityInside uses the rolling 20-tick mean for shock damage and skips lossless wires. Insulation.modifyProperties doubles loss for thin bare wire and triples it from quadruple up. Melting insulation exposes bare wire of the same width. Marrow currently queries entities inside the block on delivery. Multiple deliveries in a tick can trigger multiple damage calls.
