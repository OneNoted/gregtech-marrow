import { mkdirSync, readFileSync, writeFileSync } from "node:fs"

const [originals, spoken, ours, out] = process.argv.slice(2)
if (!out) throw new Error("bun tools/languages.ts <folders with the original's lang files, joined by a comma> <folder with names_*.json> <our en_us.json> <assets folder>")

type Words = Record<string, string>
const read = (path: string): Words => JSON.parse(readFileSync(path, "utf8"))
const [generated, written] = originals.split(",")
const english = read(`${generated}/en_us.json`)
const own = read(ours)
const unused = /^(config|command\\.gtceu\\.(cape|dump_data|share_prospection_data)|curios|ldlib|gtceu\.(jei|top|placeholder_info)|(block|item|entity)\.gtceu\.[^.]+$)/
const texts = Object.keys(english).filter(key => !unused.test(key) && !(key in own))
const patterns = Object.keys(own).filter(key => /^item\.gtceu\.\w+$/.test(key) && english[key]?.includes("%s"))
const keys = Object.keys(english).filter(key => key.startsWith("gtceu.key."))
const filled = (words: Words) => Object.fromEntries([
  ...patterns.map(key => [key.replace("item.gtceu.", "gtceu.filled."), words[key]]),
  ...keys.map(key => [key.replace("gtceu.key.", "key.gtceu."), words[key]]),
  ["key.category.gtceu.keys", "GregTech CEu"],
].filter(([, text]) => text))
const save = (folder: string, language: string, words: Words) => {
  mkdirSync(`${out}/${folder}/lang`, { recursive: true })
  writeFileSync(`${out}/${folder}/lang/${language}.json`, JSON.stringify(words, null, 1) + "\n")
}

save("gregtech", "en_us", { ...Object.fromEntries(texts.map(key => [key, english[key]])), ...filled(english) })
for (const language of ["ja_jp", "ru_ru", "uk_ua", "zh_cn", "zh_tw"]) {
  const words = read(`${written}/${language}.json`)
  const names = read(`${spoken}/names_${language}.json`)
  const all: Words = {}
  let missing = 0
  for (const key of [...Object.keys(own), ...texts]) {
    const [, kind, path] = key.match(/^(item|block|entity|fluid)\.gtceu\.([^.]+)$/) ?? []
    const word = (kind && names[`${kind === "fluid" ? "fluid " : ""}gtceu:${path}`]?.replace(/\s*§r\s*$/, "")) || words[key]
    if (word !== undefined) all[key] = word
    else missing++
  }
  save("gtceu", language, { ...all, ...filled(words) })
  console.log(language, Object.keys(all).length, "texts,", missing, "missing")
}
