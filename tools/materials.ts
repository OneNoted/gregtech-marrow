import { readFileSync, writeFileSync } from "node:fs"

type Material = {
  name: string
  rgb: string
  rgb2: string
  icons: string
  formula: string
  mass: number
  parts: [string, number][]
  flags: string[]
  props: Record<string, Record<string, any>>
}

const [dump, out] = process.argv.slice(2)
if (!dump || !out) throw new Error("usage: bun tools/materials.ts <materials.jsonl> <out.blood>")

const none = (v: unknown) => v === null || v === undefined || v === "null"
const yes = (v: boolean, letter: string) => (v ? letter : "")
const thousandths = (v: number) => Math.round(v * 1000)

const facts: Record<string, (p: Record<string, any>, m: Material) => string> = {
  DUST: (p) => `dust:${p.harvestLevel}:${p.burnTime}`,
  INGOT: (p, m) =>
    `ingot:${[p.smeltingInto, p.arcSmeltingInto, p.macerateInto].map((x) => (x === m.name ? "" : x)).join(":")}:${none(p.magneticMaterial) ? "" : p.magneticMaterial}`,
  GEM: () => "gem",
  FLUID: () => "fluid",
  WOOD: () => "wood",
  POLYMER: () => "polymer",
  EMPTY: () => "",
  HAZARD: () => "",
  BLAST: (p) =>
    `blast:${p.blastTemperature}:${(p.gasTier ?? "").toLowerCase()}:${[p.durationOverride, p.EUtOverride, p.vacuumDurationOverride, p.vacuumEUtOverride].map((n) => (n < 0 ? "" : n)).join(":")}`,
  ALLOY_BLAST: (p) => `alloy_blast:${p.temperature}`,
  WIRE: (p) => `wire:${p.voltage}:${p.amperage}:${p.lossPerBlock}:${p.superconductorCriticalTemperature}:${yes(p.isSuperconductor, "s")}`,
  FLUID_PIPE: (p) =>
    `fluid_pipe:${p.throughput}:${p.maxFluidTemperature}:${yes(p.gasProof, "g")}${yes(p.cryoProof, "c")}${yes(p.plasmaProof, "p")}${yes(Object.values(p.containmentPredicate).includes(true), "a")}`,
  ITEM_PIPE: (p) => `item_pipe:${p.priority}:${thousandths(p.transferRate)}`,
  ROTOR: (p) => `rotor:${p.power}:${thousandths(p.damage)}:${p.durability}:${p.efficiency}`,
  TOOL: (p) =>
    `tool:${thousandths(p.harvestSpeed)}:${thousandths(p.attackDamage)}:${thousandths(p.attackSpeed)}:${p.durability}:${p.harvestLevel}:${p.prospectingDepth}:${p.enchantability}:${yes(p.ignoreCraftingTools, "n")}${yes(p.isUnbreakable, "u")}${yes(p.isMagnetic, "m")}:${kit(p.types)}`,
  ORE: (p) =>
    `ore:${p.oreMultiplier}:${p.byProductMultiplier}:${yes(p.emissive, "e")}:${p.oreByProducts.join("+")}:${none(p.directSmeltResult) ? "" : p.directSmeltResult}:${none(p.washedIn) ? "" : p.washedIn}:${p.separatedInto.join("+")}`,
  ARMOR: (p) =>
    `armor:${p.durabilityMultiplier}:${["HELMET", "CHESTPLATE", "LEGGINGS", "BOOTS"].map((k) => p.protectionValues[k]).join("+")}:${p.enchantability}:${thousandths(p.toughness)}:${thousandths(p.knockbackResistance)}`,
}

function kit(types: string[]): string {
  const has = new Set(types)
  if (has.has("lv_drill")) return has.has("mortar") ? "metal+mortar" : "metal"
  if (has.has("mortar")) return "stone"
  if (has.has("plunger")) return "mallet+plunger"
  if (types.length === 1 && has.has("mallet")) return "mallet"
  throw new Error("unknown set of tools " + types)
}

const materials: Material[] = readFileSync(dump, "utf8").trim().split("\n").map((l) => JSON.parse(l))
materials.sort((a, b) => (a.name < b.name ? -1 : 1))
const names = new Set(materials.map((m) => m.name))

const rows = materials.map((m) => {
  for (const key of Object.keys(m.props)) if (!facts[key]) throw new Error(`${m.name} has the unknown property ${key}`)
  for (const [part] of m.parts) if (!names.has(part)) throw new Error(`${m.name} is made of the unknown ${part}`)
  const props = Object.keys(m.props).sort().map((k) => facts[k](m.props[k], m)).filter(Boolean)
  const flags = m.flags.map((f) => f.toLowerCase().replace(/^generate_rotor$/, "rotor_shape").replace(/^generate_/, ""))
  return [
    m.name,
    `${m.rgb} ${m.rgb2}`,
    m.icons,
    m.formula,
    m.mass,
    m.parts.map(([n, c]) => `${n}:${c}`).join(" "),
    flags.join(" "),
    props.join(" "),
  ].join("|")
})

const per = 110
const chunks: string[] = []
for (let i = 0; i < rows.length; i += per) chunks.push(rows.slice(i, i + per).join("\n"))
let text = "namespace gregtech\n\n"
text += `pub const MATERIAL_COUNT: u64 = ${rows.length}\npub const MATERIAL_CHUNKS: u64 = ${chunks.length}\n\n`
text += "pub fn material_chunk(n: u64) -> str {\n    match n {\n"
chunks.forEach((c, i) => (text += `        ${i} => """\n${c}\n""",\n`))
text += '        _ => "",\n    }\n}\n'
writeFileSync(out, text)
console.log(`${rows.length} materials, ${text.length} characters`)
