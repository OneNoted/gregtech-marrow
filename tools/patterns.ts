import { readFileSync, writeFileSync } from "node:fs"

type Rule = {
  type: string, blocks: string[], minCount?: number, maxCount?: number,
  minLayerCount?: number, maxLayerCount?: number, previewCount?: number
}
type Pattern = {
  id: string, flip: boolean, axes: string[], center: number[], repeat: number[][], layers: string[][],
  legend: Record<string, { common: Rule[], limited: Rule[], controller?: boolean }>
}

const abilities: Record<string, string> = {
  advanced_data_access_hatch: "4:data_access 5:assembly_data",
  auto_maintenance_hatch: "4:maintenance", cupronickel_coil_block: "8:coil", empty_tier_i_battery: "9:battery",
  ev_battery_buffer_16x: "10:buffer16", ev_battery_buffer_4x: "10:buffer4", ev_diode: "34:passthrough",
  ev_energy_input_hatch: "43:all_energy_in 22:input_energy",
  ev_energy_output_hatch: "43:all_energy_out 22:output_energy 18:engine_out",
  ev_input_bus: "14:import_items", ev_output_bus: "14:export_items",
  ev_input_hatch: "27:import_fluids 10:import_fluids_1x", ev_output_hatch: "26:export_fluids 10:export_fluids_1x",
  ev_machine_hull: "10:hull", ev_muffler_hatch: "8:muffler", ev_rotor_holder: "6:rotor_holder",
  ev_substation_input_hatch_64a: "6:substation_input_energy", ev_substation_output_hatch_64a: "6:substation_output_energy",
  filter_casing: "2:filter", hpca_active_cooler_component: "6:hpca_component",
  iv_1024a_laser_source_hatch: "15:output_laser", iv_1024a_laser_target_hatch: "15:input_laser",
  iv_energy_output_hatch: "15:extreme_engine_out", iv_parallel_hatch: "4:parallel_hatch",
  luv_energy_input_hatch: "9:fusion1", uv_energy_input_hatch: "6:fusion2 3:fusion3", lv_output_hatch: "2:pump_output"
}
const groups = new Map<string,string>()
function predicate(r: Rule) {
  const ids = [...new Set(r.blocks.map(b => b.match(/\{([^}]+)\}/)![1].replace(/^gtceu:/, "")))].sort()
  let name = ids[0] ?? (r.type === "unknown" ? "snow" : r.type)
  if (ids.length > 1 || name === "snow") {
    if (name === "snow") ids.push("minecraft:snow", "minecraft:snow_block")
    else name = abilities[name]?.split(" ").find(s => s.startsWith(ids.length + ":"))?.split(":")[1]!
    if (!name || groups.has(name) && groups.get(name) !== ids.join(" ")) throw Error(ids.join(" "))
    groups.set(name, ids.join(" "))
    name = "@" + name
  }
  const limits = [r.minCount, r.maxCount, r.minLayerCount, r.maxLayerCount, r.previewCount]
  return [name, ...limits].join(",").replace(/,+$/, "")
}

const [source, out] = process.argv.slice(2)
const patterns: Pattern[] = readFileSync(source, "utf8").trim().split("\n").map(line => JSON.parse(line))
const rows = new Map<string, { names:string[], legend:string[][] }>()
for (const p of patterns.sort((a,b) => a.id.localeCompare(b.id))) {
  const name = p.id.slice(6)
  const shape = [p.axes.map(a => a[0]).join("") + (p.flip ? "+" : ""), p.center.slice(0,3).join(" "),
    p.layers.map((rows,i) => (p.repeat[i].join() === "1,1" ? "" : p.repeat[i].join("-") + ":") + rows.join("/")).join(" ")].join("|")
  const legend = Object.entries(p.legend).map(([k,v]) => k + "=" + (v.controller ? "self" :
    [...new Set([...v.limited, ...v.common].map(predicate))].join(" ")))
  const family = name.match(/_(large_boiler|multiblock_tank|large_miner|bedrock_ore_miner|fluid_drilling_rig|fusion_reactor|large_turbine)$/)?.[1] ?? name
  const key = family + "|" + shape
  const row = rows.get(key) ?? { names: [], legend: [] }
  row.names.push(name)
  row.legend.push(legend)
  rows.set(key, row)
}
const lines = [...rows].map(([key,row]) => {
  const legend = row.legend[0].map((_,i) => {
    const values = row.legend.map(l => l[i])
    return new Set(values).size === 1 ? values[0] : values.join(";")
  })
  return [row.names.join(" "), key.slice(key.indexOf("|")+1), ...legend].join("|")
})
const table = (name:string, lines:string[]) => 'pub const ' + name + ': str = """\n' + lines.join("\n") + '\n"""\n'
writeFileSync(out, "namespace gregtech\n\n" + table("PART_GROUPS", [...groups].sort().map(g => g.join("|"))) + "\n" + table("PATTERNS",lines))
