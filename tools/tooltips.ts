import { mkdirSync, readFileSync, writeFileSync } from "node:fs"

const [plain, shifted, out] = process.argv.slice(2)
if (!out) throw new Error("bun tools/tooltips.ts <tooltips.jsonl> <tooltips.jsonl with shift held> <assets folder>")

type Text = string | { text?: string; translate?: string; with?: Text[]; extra?: Text[]; color?: string }
type Item = { id: string; lines: Text[] }
const read = (path: string): Item[] => readFileSync(path, "utf8").trim().split("\n").map(line => JSON.parse(line))
const colours: Record<string, string> = { yellow: "e", green: "a", red: "c", dark_red: "4", gray: "7", dark_gray: "8", gold: "6", aqua: "b", white: "f", blue: "9", light_purple: "d", dark_green: "2", dark_aqua: "3", dark_purple: "5" }

const write = (text: Text): string => {
  if (typeof text === "string") return text
  const colour = text.color?.startsWith("#") ? `#${text.color.slice(-6)}` : colours[text.color ?? ""]
  if (text.color && !colour) throw new Error(`no code for the colour ${text.color}`)
  const own = text.translate ? `{${[text.translate, ...(text.with ?? []).map(write)].join("|")}}` : text.text ?? ""
  return (colour ? `§${colour}` : "") + own + (text.extra ?? []).map(write).join("")
}
const uses = (lines: string[]): string[] => {
  const left = Number(lines.find(line => line.startsWith("{item.gtceu.tool.tooltip.general_uses|"))?.split("|")[1].replace(/[},]/g, ""))
  return lines.map(line => line.replace(/^(\{item\.gtceu\.tool\.tooltip\.(?:general|crafting)_uses)\|([\d,]+)\}$/, (_, name, count) => `${name}|@${Math.round(left / Number(count.replaceAll(",", "")))}}`))
}
const both = (a: string[], b: string[]): string[] => {
  let from = 0
  while (from < a.length && a[from] === b[from]) from++
  let end = 0
  while (end < Math.min(a.length, b.length) - from && a[a.length - 1 - end] === b[b.length - 1 - end]) end++
  return [...a.slice(0, from).map(x => ` ${x}`), ...a.slice(from, a.length - end).map(x => `-${x}`), ...b.slice(from, b.length - end).map(x => `+${x}`), ...a.slice(a.length - end).map(x => ` ${x}`)]
}

const once = (lines: string[]): string[] => (lines.indexOf(lines[0], 1) > 0 ? lines.slice(1) : lines)

const held = new Map(read(shifted).map(item => [item.id, item.lines]))
const numbers = new Map<string, number>()
const rows = new Map<string, string[]>()
for (const item of read(plain)) {
  const [a, b] = [item.lines, held.get(item.id) ?? []].map(lines => once(uses(lines.map(write))))
  const lines = both(a, b)
  if (lines.length === 0) continue
  if (lines.some(line => line.includes("\n"))) throw new Error(`${item.id} has a line break in it`)
  const text = lines.map(line => numbers.get(line) ?? (numbers.set(line, numbers.size), numbers.size - 1)).join(" ")
  rows.set(text, [...(rows.get(text) ?? []), item.id.replace("gtceu:", "")])
}
mkdirSync(`${out}/gtceu/data`, { recursive: true })
writeFileSync(`${out}/gtceu/data/tooltips.txt`, [...numbers.keys(), "", ...[...rows].map(([text, ids]) => `${ids.join(" ")}|${text}`), ""].join("\n"))
console.log(rows.size, "different tooltips made of", numbers.size, "lines")
