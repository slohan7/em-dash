import { Vertical } from "../../../lib/claims/claimTypes";

export const africaEnergyAccessVertical: Vertical = {
  id: "africa_energy_access",
  name: "Africa Energy Access",
  countries: [
    { id: "kenya", name: "Kenya", iso2: "KE" },
    { id: "nigeria", name: "Nigeria", iso2: "NG" },
  ],
  subsectors: [
    { id: "paygo", name: "PAYGo solar / solar home systems", code: "paygo_solar" },
    { id: "mini_grid", name: "mini-grids / metro-grids", code: "mini_grid" },
  ],
  scorecards: ["bankability", "venture_scalability"],
};
