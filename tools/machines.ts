import { existsSync, readFileSync, writeFileSync } from "node:fs"

const [dump, original, out] = process.argv.slice(2)
if (!out) throw new Error("usage: bun tools/machines.ts <folder with machines.jsonl> <original> <out.blood>")

const TIERS = ["ulv", "lv", "mv", "hv", "ev", "iv", "luv", "zpm", "uv", "uhv"]
const FIRST = ["Primitive", "Basic", "§bAdvanced", "§6Advanced", "§5Advanced", "§9Elite", "§dElite", "§cElite", "§3Ultimate", "§4Epic"]
const LAST = ["", "", "", "II", "III", "", "II", "III", "", ""]
const SHORT = ["§8ULV", "§7LV", "§bMV", "§6HV", "§5EV", "§9IV", "§dLuV", "§cZPM", "§3UV", "§4UHV"]
const LONG = ["§8Ultra Low", "§7Low", "§bMedium", "§6High", "§5Extreme", "§9Insane", "§dLudicrous", "§cZPM", "§3Ultimate", "§4Ultra High"]
const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"]
const FACE: Record<string, string> = { up: "u", down: "d", north: "n", south: "s", west: "w", east: "e" }

type Machine = Record<string, any>
type Layer = { face: string; depth: number; texture: string; glow: boolean; tint: number }

const read = (file: string) => JSON.parse(readFileSync(file, "utf8"))
const lang: Record<string, string> = read(`${original}/src/generated/resources/assets/gtceu/lang/en_us.json`)

function model(name: string): any {
  for (const root of ["generated", "main"]) {
    const file = `${original}/src/${root}/resources/assets/gtceu/models/${name.replace("gtceu:", "")}.json`
    if (existsSync(file)) return read(file)
  }
  return {}
}

function flatten(m: any): { textures: Record<string, string>; elements: any[] } {
  const own = typeof m === "string" ? model(m) : m
  const parent = own.parent ? flatten(own.parent) : { textures: {}, elements: [] }
  return { textures: { ...parent.textures, ...own.textures }, elements: own.elements ?? parent.elements }
}

function layers(m: any): Layer[] | null {
  const { textures, elements } = flatten(m)
  const real = (t: string): string => (t.startsWith("#") ? real(textures[t.slice(1)] ?? "gtceu:block/void") : t.replace("gtceu:block/", ""))
  const found: Layer[] = []
  if (!elements.length) {
    const side = (f: string) => textures.all ?? { up: textures.top, down: textures.bottom }[f] ?? textures.side
    return Object.keys(FACE).map((face) => ({ face, depth: 0, texture: real(side(face)), glow: false, tint: 0 }))
  }
  for (const e of elements) {
    for (const [face, f] of Object.entries<any>(e.faces)) {
      const texture = real(f.texture)
      if (texture === "void") continue
      const axis = { up: 1, down: 1, north: 2, south: 2, west: 0, east: 0 }[face]!
      const far = ["up", "south", "east"].includes(face)
      const depth = Math.abs((far ? e.to : e.from)[axis] - (far ? 16 : 0))
      const flat = [0, 1, 2].filter((k) => k !== axis).every((k) => Math.abs(e.from[k]) < 0.1 && Math.abs(e.to[k] - 16) < 0.1)
      if (!flat || depth > 0.1) return null
      found.push({ face, depth, texture, glow: e.forge_data?.block_light === 15, tint: f.tintindex > 1 ? f.tintindex : 0 })
    }
  }
  return found.sort((a, b) => a.depth - b.depth)
}

function draw(name: string, m: any): { base: string; over: string } | null {
  const all = layers(m)
  if (!all) return null
  const base: Record<string, string> = {}
  const over = new Map<string, string>()
  for (const l of all) {
    if (!base[l.face]) base[l.face] = l.texture
    else {
      const key = `${l.glow ? "*" : ""}${l.tint === 2 ? "^" : l.tint === 3 ? "^^" : ""}:${l.texture}`
      if (l.tint !== 9) over.set(key, (over.get(key) ?? "") + FACE[l.face])
    }
  }
  const sides = [base.down, base.north, base.up]
  const folder = base.north?.replace(/\/side$/, "")
  const tier = name.split("_")[0]
  const casing = sides.every((s) => s === base.north) ? base.north : sides[0] === `${folder}/bottom` && sides[2] === `${folder}/top` ? `${folder}/` : sides.join(" ")
  return { base: casing === `casings/voltage/${tier}/` ? "@" : casing, over: glowing([...over].map(([k, f]) => [...f].sort().join("") + k)) }
}

function glowing(tokens: string[]): string {
  const left = [...tokens]
  const done: string[] = []
  while (left.length) {
    const one = left.shift()!
    const [faces, texture] = one.split(":")
    const twin = `${faces}*:${texture}_emissive`
    const at = faces.includes("*") || faces.includes("^") ? -1 : left.indexOf(twin)
    if (at >= 0) left.splice(at, 1)
    done.push(at >= 0 ? `${faces}+:${texture}` : one)
  }
  return done.join(" ")
}

const NAMES: Record<string, string> = { n: "front", s: "back", u: "top", d: "bottom", ew: "side" }

function shorten(over: string, folder: string, suffix: string): string {
  return over.split(" ").map((token) => {
    const [faces, texture] = token.split(":")
    return texture === `${folder}/overlay_${NAMES[faces.replace(/[+*^]/g, "")]}${suffix}` ? faces : token
  }).join(" ")
}

function pictures(name: string): string[] {
  const m = model(`block/machine/${name}`)
  const states: [string, any][] = [
    ...Object.entries<any>(m.variants ?? {}).map(([k, v]) => [k, (Array.isArray(v) ? v[0] : v).model] as [string, any]),
    ...(m.multipart ?? []).map((p: any) => [Object.entries(p.when ?? {}).map((e) => e.join("=")).join(","), (Array.isArray(p.apply) ? p.apply[0] : p.apply).model] as [string, any]),
  ]
  const pick = (...words: string[]) => states.find(([k]) => words.some((w) => k.includes(w)))?.[1]
  const still = pick("status=idle", "transform_up=false", "taped=false", "active=false") ?? states[0][1]
  const idle = draw(name, still)
  if (!idle) return ["special", "", "", "", ""]
  const folder = /:(\S+)\/overlay_(front|top|side|bottom|back)(?= |$)/.exec(idle.over)?.[1] ?? ""
  const short = shorten(idle.over, folder, "")
  const more = (on: any, suffix: string) => {
    const d = on && draw(name, on)
    if (!d || d.over === idle.over) return ""
    const changed = shorten(d.over, folder, suffix)
    return changed === short ? "+" : changed
  }
  return [idle.base.replace(/^casings\/steam\/bricked_(bronze|steel)\/$/, name.match(/^(lp|hp)_/) ? "&" : "$&"), folder, short, more(pick("status=working", "transform_up=true", "taped=true", "active=true"), "_active"), more(pick("status=suspend"), "_paused")]
}

function title(m: Machine, tier: number): string {
  let name: string = (m.langValue ?? lang[`block.gtceu.${m.id.slice(6)}`]).replace(/ ?§r$/, "").trim()
  if (tier < 0) return name.replace(/^(Low|High) Pressure/, "&")
  const swap = (from: string, to: string) => {
    if (name.startsWith(from + " ")) name = to + name.slice(from.length)
    else if (name.endsWith(" " + from)) name = name.slice(0, -from.length) + to
  }
  swap(`${LONG[tier]} Voltage§r`, "~")
  swap(FIRST[tier], "<")
  swap(SHORT[tier] + "§r", "@")
  swap(SHORT[tier], "@")
  if (/^(Quantum|Super) /.test(name)) swap(ROMAN[tier], "$")
  if (LAST[tier] && name.endsWith(" " + LAST[tier])) name = name.slice(0, -LAST[tier].length - 1) + " >"
  else if (!LAST[tier] && name.startsWith("<")) name += " >"
  return name
}

const families = new Map<string, Map<string, Machine>>()
for (const line of readFileSync(`${dump}/machines.jsonl`, "utf8").trim().split("\n")) {
  const m: Machine = JSON.parse(line)
  const id = m.id.slice(6)
  const [tier, ...rest] = id.split("_")
  const tiered = rest.length > 0 && [...TIERS, "lp", "hp"].includes(tier)
  const family = tiered ? rest.join("_") : id
  families.set(family, (families.get(family) ?? new Map()).set(tiered ? tier : "", m))
}

const rows: string[] = []
for (const [family, members] of [...families].sort(([a], [b]) => (a < b ? -1 : 1))) {
  const order = [...members.keys()].sort((a, b) => [...TIERS, "lp", "hp"].indexOf(a) - [...TIERS, "lp", "hp"].indexOf(b))
  const facts = order.map((t) => {
    const m = members.get(t)!
    const facing = { NON_Y_AXIS: "y", ALL: "a", NONE: "n" }[m.rotationState as string] + (m.allowExtendedFacing ? "x" : "")
    const types = m.recipeTypes.map((r: string) => r.slice(6)).filter((r: string) => r !== "dummy").join(" ")
    const kind = m.machine._class.split(".").pop().replace(/Machine$/, "")
    return [title(m, TIERS.indexOf(t)), kind, facing, types, ...pictures(t ? `${t}_${family}` : family)].join("|")
  })
  const different = new Set(facts)
  if (different.size === 1) rows.push(`${family}|${order.join(" ")}|${facts[0]}`)
  else for (const f of different) rows.push(`${family}|${order.filter((_, i) => facts[i] === f).join(" ")}|${f}`)
}
writeFileSync(out, `namespace gregtech\n\npub const MACHINES: str = """\n${rows.join("\n")}\n"""\n`)
console.log(`${families.size} families, ${rows.length} rows`)
