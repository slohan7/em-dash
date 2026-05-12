/**
 * One-time script: converts us-atlas states-10m.json (Albers USA projected)
 * to WGS84 GeoJSON suitable for globe.gl.
 *
 * Run: node scripts/buildUsStatesGeo.mjs
 */
import { feature } from "topojson-client";
import { geoAlbersUsa } from "d3-geo";
import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// us-atlas is generated with default geoAlbersUsa() — scale 1070, translate [480, 250]
const projection = geoAlbersUsa();

function invertPoint([x, y]) {
  return projection.invert([x, y]) ?? [x, y];
}

function invertRing(ring) {
  return ring.map(invertPoint);
}

function invertGeometry(geom) {
  if (!geom) return geom;
  if (geom.type === "Polygon") {
    return { ...geom, coordinates: geom.coordinates.map(invertRing) };
  }
  if (geom.type === "MultiPolygon") {
    return {
      ...geom,
      coordinates: geom.coordinates.map((poly) => poly.map(invertRing)),
    };
  }
  return geom;
}

const topoRaw = readFileSync(
  join(root, "node_modules/us-atlas/states-10m.json"),
  "utf8"
);
const topo = JSON.parse(topoRaw);
const geo = feature(topo, topo.objects.states);

const reprojected = {
  type: "FeatureCollection",
  features: geo.features.map((f) => ({
    ...f,
    geometry: invertGeometry(f.geometry),
  })),
};

mkdirSync(join(root, "public/geo"), { recursive: true });
const outPath = join(root, "public/geo/us-states.geojson");
writeFileSync(outPath, JSON.stringify(reprojected));

console.log(`✓ Wrote ${reprojected.features.length} state features → ${outPath}`);

// Spot-check: California (FIPS 6) should be in the Pacific West
const ca = reprojected.features.find((f) => String(f.id) === "6");
if (ca) {
  const ring = ca.geometry.coordinates[0];
  const sample = ring[Math.floor(ring.length / 2)];
  console.log(`  California sample coord: [${sample[0].toFixed(2)}, ${sample[1].toFixed(2)}]`);
  console.log(`  (expect roughly lon ≈ -120, lat ≈ 37)`);
}
