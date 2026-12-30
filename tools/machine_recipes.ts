import { execFileSync } from "node:child_process"
import { readFileSync, writeFileSync } from "node:fs"

const [dump, zip] = process.argv.slice(2)
if (!dump) throw new Error("usage: bun tools/machine_recipes.ts recipes.jsonl [packed.zip]")

const generated = new Set<bigint>()
if (zip) {
  const b = execFileSync("unzip", ["-p", zip, "assets/gtceu/data/machine_recipes.bin"], { maxBuffer: 16 << 20 })
  if (b.readUInt32LE(0) !== 0x31525447 || Bun.hash.xxHash64(b.subarray(0, -8)) !== b.readBigUInt64LE(b.length - 8))
    throw new Error("bad machine recipe file")
  for (let i = 0; i < b.readUInt32LE(8); i++) generated.add(b.readBigUInt64LE(16 + i * 52))
}

function data(nbt: string): string {
  if (!nbt) return ""
  if (nbt === "{Damage:0}") return "[undamaged]"
  if (nbt === "{Damage:0,GT.Tool:{}}") return "[new_tool]"
  const rotor = nbt.match(/^\{GT.PartStats:\{Material:"gtceu:(\w+)"\}\}$/)
  if (rotor) return "[" + rotor[1] + "]"
  const lamp = nbt.match(/^\{bloom:(\d)b,inverted:(\d)b,lit:(\d)b\}$/)
  if (lamp) return "[lamp_" + lamp.slice(1).join("") + "]"
  const research = nbt.match(/^\{assembly_line_research:\{research_id:"([^"]+)",research_type:"gtceu:assembly_line"\}\}$/)
  if (research) return "[" + research[1] + "]"
  throw new Error(nbt)
}

function word(w: any): string {
  const c = w.content
  if (c.type === "gtceu:circuit") return "@" + c.configuration
  const v = c.ingredient ?? c.value?.[0] ?? c
  const name = v.tag ? "#" + v.tag.replace(/^forge:/, "c:") : (v.item ?? v.fluid).replace(/^minecraft:chain$/, "minecraft:iron_chain")
  const amount = c.count ?? c.amount ?? 1
  const chance = w.chance && w.chance !== 10000 ? "?" + w.chance + (w.maxChance ? "/" + w.maxChance : "") : ""
  if (w.tierChanceBoost || c.value?.length > 1) throw new Error(JSON.stringify(w))
  return (w.chance === 0 ? "!" : "") + (c.value ? "~" : "") + name + data(v.nbt) + (amount === 1 ? "" : "*" + amount) + chance
}

function side(s: any): string {
  return [...(s?.item ?? []), ...(s?.fluid ?? [])].map(word).join(" ")
}

function row(r: any): string {
  const eu = (r.tickInputs?.eu?.[0].content ?? 0) - (r.tickOutputs?.eu?.[0].content ?? 0)
  const options = Object.entries(r.data ?? {}).map(([k, v]) => k + "=" + v)
  if (r.category !== r.type) options.push("category=" + r.category)
  if (r.tickInputs?.cwu) options.push("cwu=" + r.tickInputs.cwu[0].content)
  for (const c of r.recipeConditions ?? []) {
    switch (c.type) {
      case "research":
        for (const x of c.research) options.push("research=" + x.researchId + "+" + x.dataItem.id)
        break
      case "adjacent_fluid":
        for (const f of c.fluids) options.push("adjacent=" + f.slice(1))
        break
      case "environmental_hazard": options.push("hazard=" + c.condition); break
      case "dimension": case "cleanroom": options.push(c.type + "=" + c[c.type]); break
      default: throw new Error(JSON.stringify(c))
    }
  }
  if (!r._id.startsWith(r.type + "/")) throw new Error(r._id)
  return [r._id.slice(6), r.duration, eu, side(r.inputs), side(r.outputs), options.join(" ")].join("|")
}

const recipes = new Map<string, any>()
for (const line of readFileSync(dump, "utf8").trim().split("\n")) {
  const r = JSON.parse(line)
  recipes.set(r._id, r)
}
const rows: string[] = []
for (const r of recipes.values()) {
  if (!r.type.startsWith("gtceu:") || r.type.includes("crafting")) continue
  if (!generated.delete(Bun.hash.xxHash64(r._id))) rows.push(row(r))
}
if (generated.size) throw new Error(generated.size + " unknown rule ids")
const chunks: string[] = []
for (let i = 0; i < rows.length; i += 200)
  chunks.push('        ' + chunks.length + ' => """\n' + rows.slice(i, i + 200).join("\n") + '\n""",')
writeFileSync("machine_table.blood", [
  "namespace gregtech", "", "pub const MACHINE_CHUNKS: u64 = " + chunks.length, "",
  "pub fn machine_chunk(n: u64) -> str {", "    match n {", ...chunks, '        _ => "",', "    }", "}", "",
].join("\n"))
console.log(rows.length + " rows")
