# GregTech for Marrow

An unofficial port of [GregTech CEu Modern](https://github.com/GregTechCEu/GregTech-Modern) 7.5.3 to [Marrow](https://marrowmc.com), for Minecraft 26.4.1. The code is new and written in [Blood](https://github.com/anomalyco/blood).

You start with a flint pickaxe. Much later, sixteen energy hatches charge a ring of superconducting coils, and you have a small sun in the garden.

![A running fusion reactor at sunset, with a power substation behind it](docs/pictures/reactor.webp)

> [!NOTE]
> The GregTechCEu team did not make this port and does not support it. Please report bugs [here](https://github.com/OneNoted/gregtech-marrow/issues) and not to them.

## What is in it

Everything the original registers, from the first bronze plate to the last battery.

| | |
|---|---:|
| Items | 8,808 |
| Blocks | 3,920 |
| Machine recipes | 27,741 |
| Recipes by hand and in furnaces | 10,783 |
| Machines | 829 |
| Multiblock structures | 71 |
| Covers | 67 |

Ore veins, rubber trees, cables that burn when you ask too much of them, item and fluid pipes, cleanrooms, assembly lines, research, lasers, fusion, powered armour, monitors with their own little language. Names and tooltips come in English, Japanese, Russian, Ukrainian and both kinds of Chinese.

![A fusion reactor beside a blast furnace, a chemical reactor, a boiler and a cracker](docs/pictures/machines.webp)

Every recipe was compared with the running original, one by one. [PARITY.md](PARITY.md) lists what was compared and the few things that still differ.

## How far it has been played

This is version 0.0.1, so keep backups.

| Age | |
|---|---|
| Stone, steam, low voltage | played from bare hands |
| Medium voltage | played up to the first machine |
| High voltage to fusion | works in tests and test worlds, nobody has played through it yet |

For those runs the ores were handed out, and walking and waiting were sped up. If you get further, you are the first. Please tell us what breaks.

## Install

You need Marrow 0.3.28 or newer. Its [quickstart](https://marrowmc.com/docs/quickstart) takes a few minutes. The server and every player need the mod.

1. Download the `.clot` for your system from the [latest release](https://github.com/OneNoted/gregtech-marrow/releases/latest).
2. Add it to a Minecraft 26.4.1 instance of PrismLauncher:

```sh
marrow install --prism <instance> --mc 26.4.1 --pack gregtech-0.0.1-linux-x86_64.clot
```

3. Add [JEI](https://marrowmc.com/mods/jei), which shows every machine recipe:

```sh
marrow add jei --instance <instance>
```

On a server, name the file in `-Dmarrow.clot=`, as the quickstart shows.

## Play

[Playing GregTech](docs/playing.md) goes from the first tree to the fusion reactor, with the places where people get stuck. The [wiki of the original](https://gregtechceu.github.io/GregTech-Modern/) helps as well, because the machines and numbers are the same.

## Build it yourself

With Marrow, its SDK and Blood installed:

```sh
marrow check .
marrow test .
marrow fuse --compile . -o gregtech.clot --mc 26.4.1
```

[How it works inside](docs/inside.md) explains where things are. Bug reports with the machine, the recipe and what you expected are the most useful thing you can send.

## Credits and licence

The design, the numbers, the textures and the sounds are the work of the GregTechCEu team, GregoriusT, ULSTICK and many others. [ATTRIBUTION.md](ATTRIBUTION.md) names them.

The port has the same licence as the original, the [LGPL 3.0](LICENSE).
