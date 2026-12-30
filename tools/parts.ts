import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs"
import { join } from "node:path"

const [dump, original, out] = process.argv.slice(2)
if (!out) throw new Error("usage: bun tools/parts.ts <folder with items.jsonl and blocks.jsonl> <original> <out.blood>")

const generated = `${original}/src/generated/resources`
const main = `${original}/src/main/resources`
const json = (file: string) => JSON.parse(readFileSync(file, "utf8"))
const lines = (file: string) => readFileSync(`${dump}/${file}`, "utf8").trim().split("\n").map((l) => JSON.parse(l))
const lang: Record<string, string> = json(`${generated}/assets/gtceu/lang/en_us.json`)
const materials = new Set(lines("../gt7/materials.jsonl").map((m) => m.name as string))
const made = new Set(readFileSync(`${dump}/../gt7/cells.tsv`, "utf8").split("\n").map((l) => l.split("\t")[3]?.replace("gtceu:", "")))
const machines = new Set(lines("machines.jsonl").map((m) => m.id.replace("gtceu:", "") as string))

function asset(kind: string, name: string): any {
  for (const root of [generated, main]) {
    const file = `${root}/assets/gtceu/${kind}/${name}.json`
    if (existsSync(file)) return json(file)
  }
}

function tagsOf(kind: string): Map<string, string[]> {
  const found = new Map<string, string[]>()
  const walk = (folder: string, name: string) => {
    for (const entry of existsSync(folder) ? readdirSync(folder) : []) {
      const file = join(folder, entry)
      if (statSync(file).isDirectory()) walk(file, `${name}${entry}/`)
      else for (const v of json(file).values) {
        const id = typeof v === "string" ? v : v.id
        found.set(id, [...(found.get(id) ?? []), (name + entry.replace(".json", "")).replace("forge:", "c:")])
      }
    }
  }
  for (const space of ["gtceu", "forge", "minecraft"]) walk(`${generated}/data/${space}/tags/${kind}`, `${space}:`)
  return found
}

const guess = (id: string) => id.split("_").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ")
const name = (key: string, id: string) => {
  const real = lang[key]
  return real === undefined || real === guess(id) ? "" : real
}
const unless = (v: unknown, usual: unknown) => (v === usual ? "" : String(v))
const short = (texture: string) => texture.replace("gtceu:block/", "").replace("gtceu:item/", "")

const itemTags = tagsOf("items")
const blockTags = tagsOf("blocks")
const blocks = lines("blocks.jsonl")
const isBlock = new Set(blocks.map((b) => b.id))
const powered = /_buzzsaw$|^(lv|mv|hv|ev|iv)_.*_(drill|chainsaw|wrench|wire_cutter|screwdriver)$/
const elsewhere = /^rubber_|_bucket$|^sticky_resin$|^treated_wood_/

const items: string[] = []
for (const i of lines("items.jsonl")) {
  const id = i.id.replace("gtceu:", "")
  if (isBlock.has(i.id) || made.has(id) || powered.test(id) || elsewhere.test(id)) continue
  const model = asset("models/item", id)
  const layer = model?.textures?.layer0 && short(model.textures.layer0)
  let look = layer && layer !== id ? layer : ""
  if (model?.overrides?.length > 2 && !layer) look = `${id}/*${model.overrides.length}`
  if (model?.loader === "forge:fluid_container") look = "cell"
  if (model?.textures?.layer0 && model?.overrides?.length > 2) look = `${id}/*${model.overrides.length}`
  items.push([id, name(i.name, id), unless(i.stack, 64), unless(i.durability, 0), unless(i.rarity, "COMMON").toLowerCase(), look, (itemTags.get(i.id) ?? []).join(" ")].join("|"))
}

const shapes: Record<string, string[]> = {
  cube_all: ["all"],
  cube_bottom_top: ["bottom", "side", "top"],
  bottom_top: ["bottom", "side", "top"],
  hermetic_casing: ["bot_bottom", "bot_side", "bot_top"],
  cube_column: ["end", "side"],
  cube: ["down", "up", "north", "south", "west", "east"],
  orientable_with_bottom: ["bottom", "top", "front", "back", "side"],
  computer_casing: ["bottom", "top", "front", "back", "side"],
  lamp_off: ["inactive"],
  lamp_borderless_off: ["inactive"],
}
const shapeName: Record<string, string> = { cube_all: "all", cube_bottom_top: "pillar", bottom_top: "hull", hermetic_casing: "hermetic", cube_column: "column", cube: "six", orientable_with_bottom: "front", computer_casing: "front", lamp_off: "lamp", lamp_borderless_off: "lamp_borderless" }

function picture(id: string): string {
  const states = asset("blockstates", id)?.variants
  const pick = (v: any) => asset("models", (Array.isArray(v) ? v[0] : v).model.replace("gtceu:", ""))
  if (!states) return ""
  const model = pick(states[""] ?? states["active=false"] ?? Object.values(states)[0])
  const shape = model?.parent?.split("/").pop()
  if (!shapes[shape]) return ""
  const layers = shapes[shape].map((k) => short(model.textures[k]).replace("#side", short(model.textures.side ?? "")))
  const on = states["active=true"] && pick(states["active=true"])
  const lit = on ? ">" + (on.textures.top_all ? "+" + short(on.textures.top_all) : on.parent.endsWith("fire_box_active") ? "fire" : short(on.textures.all ?? on.textures.top)) : ""
  return `${shapeName[shape]}|${layers.join(" ")}${lit}`
}

const rows: string[] = []
const special: string[] = []
for (const b of blocks) {
  const id = b.id.replace("gtceu:", "")
  if (made.has(id) || machines.has(id) || elsewhere.test(id) || materials.has(id) || /concrete|marble|granite/.test(id) || /_indicator$/.test(id)) continue
  const look = picture(id)
  if (!look) { special.push(id); continue }
  const tags = blockTags.get(b.id) ?? []
  rows.push([
    id, name(`block.gtceu.${id}`, id), unless(b.hardness, 5), unless(b.resistance, 6),
    unless(b.sound.replace("minecraft:block.", "").replace(".break", ""), "metal"), b.tool ? "" : "free",
    tags.length === 1 && tags[0] === "gtceu:mineable/pickaxe_or_wrench" ? "" : tags.join(" ") || "none", look,
  ].join("|"))
}
rows.sort()
items.sort()
writeFileSync(out, `namespace gregtech\n\npub const PART_ITEMS: str = """\n${items.join("\n")}\n"""\n\npub const PART_BLOCKS: str = """\n${rows.join("\n")}\n"""\n`)
console.log(`${items.length} items, ${rows.length} blocks, not drawn by a rule: ${special.join(" ")}`)
