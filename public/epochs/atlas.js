// The application imports this module only on an explicit date selection.
async function records(file, signal) {
  const r = await fetch(new URL(file + ".bin", import.meta.url), {
    signal,
    redirect: "error",
  });
  if (!r.ok || !r.body) throw Error("Carte indisponible");
  const json = await new Response(
    r.body.pipeThrough(new DecompressionStream("gzip")),
  ).json();
  if (!Array.isArray(json) || !json.length) throw Error("Carte incomplète");
  return json;
}
function decode(ring) {
  let x = 0,
    y = 0;
  const points = [];
  for (let i = 0; i < ring.length; i += 2) {
    x += ring[i];
    y += ring[i + 1];
    points.push([x / 10000, y / 10000]);
  }
  return points;
}
function contains([x, y], ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[i],
      [c, d] = ring[j];
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a)
      inside = !inside;
  }
  return inside;
}
function polygons(coords) {
  return coords.map((rings) => {
    let left = 180,
      right = -180,
      top = -90,
      bottom = 90;
    for (const [x, y] of rings[0]) {
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.max(top, y);
      bottom = Math.min(bottom, y);
    }
    return (p) =>
      p[0] >= left &&
      p[0] <= right &&
      p[1] >= bottom &&
      p[1] <= top &&
      contains(p, rings[0]) &&
      !rings.slice(1).some((r) => contains(p, r));
  });
}
export async function prepare(year, signal, shared) {
  const regional = [1816, 1820, 1830, 1831, 1840, 1848, 1850, 1856, 1860, 1861, 1866, 1867, 1870, 1871, 1877].includes(year);
  const global = [1886, 1890, 1895, 1898, 1899, 1905, 1910, 1918, 1919, 1925, 1933, 1939, 1940, 1942, 1947, 1950, 1955, 1962, 1965, 1970, 1975, 1980, 1985, 1989, 1991, 1992, 1995].includes(year);
  const grouped = [1800,1815,1914,1945,1960].includes(year);
  const key = regional ? "europe" : global ? (year < 1945 ? "early" : "late") : year;
  const group = global ? "world" : grouped ? "shared" : null;
  const [common, rows] = await Promise.all([
    group ? (shared?.[group] ?? records(group, signal)) : [],
    shared?.key === key ? shared.rows : records(key, signal),
  ]);
  const cache = { ...shared };
  if (global || regional) Object.assign(cache, { key, rows });
  if (group) cache[group] = common;
  const areas = [],
    labels = [],
    tests = [];
  for (const [from, to, name, parts, [x, y, radius]] of [...(common || []), ...rows]) {
    if (year < from || year > to) continue;
    let title = name;
    if (regional && name === "Germany" && year < 1871) title = "Prusse";
    if (regional && name === "Austria-Hungary" && year < 1867) title = "Empire d’Autriche";
    if (global && name === "Russia (Soviet Union)") title = year < 1922 || year >= 1992 ? "Russie" : "URSS";
    if (global && name === "Germany (Prussia)") title = "Allemagne";
    if (global && name === "Italy/Sardinia") title = "Italie";
    const coordinates = parts.map((poly) => poly.map(decode));
    const id = areas.length;
    areas.push({
      type: "Feature",
      id,
      geometry: { type: "MultiPolygon", coordinates },
      properties: { name: title, idx: id },
    });
    tests.push(polygons(coordinates));
    if (radius >= 0.08 && name.length <= 48)
      labels.push({
        type: "Feature",
        geometry: { type: "Point", coordinates: [x, y] },
        properties: {
          name: title,
          priority: -radius,
          rank: radius >= 5 ? 2 : radius >= 1.5 ? 1 : 0,
          min: Math.max(0, Math.ceil(Math.log2((name.length > 20 ? 16 : 9) / radius))),
        },
      });
  }
  if (!areas.length) throw Error("Date non disponible");
  return { common: cache, areas, labels, tests };
}
const modern = [
  "atlas-progress",
  "atlas-selected",
  "atlas-hover",
  "atlas-edge",
  "atlas-border",
  "atlas-highlight",
];
// Garder une expression par territoire même sans fiches pendant les transitions Mapbox.
const colors = (pairs = []) => ["match", ["get", "idx"], -1, "transparent", ...pairs, "transparent"];
export function mount(map, data, lookup, steps) {
  const { areas, labels } = data;
  let tests = data.tests;
  const restore = [],
    layers = [],
    sources = [];
  const regions = new Map();
  let previous = "";
  function dispose() {
    for (const id of layers.reverse())
      if (map.getLayer(id)) map.removeLayer(id);
    for (const id of sources) if (map.getSource(id)) map.removeSource(id);
    for (const reset of restore.reverse()) reset();
  }
  function source(id, features) {
    map.addSource(id, {
      type: "geojson",
      data: { type: "FeatureCollection", features },
      maxzoom: 8,
      tolerance: 0.65,
    });
    sources.push(id);
  }
  function layer(l) {
    map.addLayer({ source: "epoch-land", slot: "middle", ...l });
    layers.push(l.id);
  }
  function update(props) {
    const key = JSON.stringify([props.mode, props.counts, props.links]);
    if (previous === key) return;
    previous = key;
    const totals = new Map();
    if (props.mode === "Progression") {
      for (const [iso, n] of Object.entries(props.counts || {})) {
        const c = lookup.get(iso);
        if (!c || !n) continue;
        if (!regions.has(iso))
          regions.set(
            iso,
            tests.findIndex((group) =>
              group.some((inside) => inside([c.x, c.y])),
            ),
          );
      }
      for (const countries of props.links || []) {
        for (const region of new Set(countries.map((c) => regions.get(c)))) {
          if (region >= 0) totals.set(region, (totals.get(region) || 0) + 1);
        }
      }
    }
    const pairs = [];
    for (const [id, n] of totals)
      pairs.push(id, steps.findLast((s) => n >= s.min).color);
    map.setPaintProperty(
      "epoch-area",
      "fill-color",
      colors(pairs),
    );
  }
  try {
    source("epoch-land", areas);
    source("epoch-labels", labels);
    layer({
      id: "epoch-area",
      type: "fill",
      paint: {
        "fill-color": colors(),
        "fill-opacity": 0.69,
        "fill-outline-color": "transparent",
      },
    });
    const line = { "line-join": "round", "line-cap": "round" };
    layer({
      id: "epoch-shadow",
      type: "line",
      layout: line,
      paint: {
        "line-color": "#182432",
        "line-width": ["interpolate", ["linear"], ["zoom"], 1, 1.35, 4, 2.65, 8, 4.1],
        "line-blur": 0.65,
        "line-opacity": 0.74,
      },
    });
    layer({
      id: "epoch-border",
      type: "line",
      layout: line,
      paint: {
        "line-color": "#ffe1aa",
        "line-width": ["interpolate", ["linear"], ["zoom"], 1, 0.55, 4, 1.15, 8, 1.85],
        "line-opacity": 0.96,
      },
    });
    layer({
      id: "epoch-title",
      source: "epoch-labels",
      slot: "top",
      type: "symbol",
      filter: [">=", ["zoom"], ["get", "min"]],
      layout: {
        "text-field": ["get", "name"],
        "symbol-sort-key": ["get", "priority"],
        "text-font": ["DIN Offc Pro Medium", "Arial Unicode MS Regular"],
        "text-size": ["interpolate", ["linear"], ["zoom"], 1, ["+", 10, ["get", "rank"]], 6, ["+", 12, ["*", 2, ["get", "rank"]]], 10, ["+", 14, ["*", 2, ["get", "rank"]]]],
        "text-padding": 8,
        "text-letter-spacing": ["match", ["get", "rank"], 2, 0.115, 1, 0.055, 0.025],
        "text-max-width": 12,
      },
      paint: {
        "text-color": "#fff7e2",
        "text-halo-color": "#152131",
        "text-halo-blur": 0.65,
        "text-halo-width": 1.8,
      },
    });
    for (const id of modern) {
      const old = map.getLayoutProperty(id, "visibility") || "visible";
      restore.push(() => map.setLayoutProperty(id, "visibility", old));
      map.setLayoutProperty(id, "visibility", "none");
    }
    // Retain the transparent contemporary hit target for the country panel.
    const opacity = map.getPaintProperty("atlas-fill", "fill-opacity");
    restore.push(() =>
      map.setPaintProperty("atlas-fill", "fill-opacity", opacity),
    );
    map.setPaintProperty("atlas-fill", "fill-opacity", 0);
    if (map.getStyle().imports?.some((i) => i.id === "basemap")) {
      for (const name of ["showAdminBoundaries", "showPlaceLabels"]) {
        const old = map.getConfigProperty("basemap", name) ?? true;
        restore.push(() => map.setConfigProperty("basemap", name, old));
        map.setConfigProperty("basemap", name, false);
      }
    }
    return {
      dispose,
      replace(next) {
        tests = next.tests;
        regions.clear();
        previous = "";
        map
          .getSource("epoch-land")
          .setData({ type: "FeatureCollection", features: next.areas });
        map
          .getSource("epoch-labels")
          .setData({ type: "FeatureCollection", features: next.labels });
      },
      update,
      nameAt(point) {
        return (
          map.queryRenderedFeatures(point, { layers: ["epoch-area"] })[0]
            ?.properties?.name || ""
        );
      },
    };
  } catch (error) {
    dispose();
    throw error;
  }
}
