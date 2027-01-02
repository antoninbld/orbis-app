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
  const [common, rows] = await Promise.all([
    shared || records("shared", signal),
    records(year, signal),
  ]);
  const areas = [],
    labels = [],
    tests = [];
  for (const [from, to, name, parts, [x, y, radius]] of [...common, ...rows]) {
    if (year < from || year > to) continue;
    const coordinates = parts.map((poly) => poly.map(decode));
    const id = areas.length;
    areas.push({
      type: "Feature",
      id,
      geometry: { type: "MultiPolygon", coordinates },
      properties: { name, idx: id },
    });
    tests.push(polygons(coordinates));
    if (radius >= 0.08 && name.length <= 48)
      labels.push({
        type: "Feature",
        geometry: { type: "Point", coordinates: [x, y] },
        properties: {
          name,
          priority: -radius,
          min: Math.max(0, Math.ceil(Math.log2(10 / radius))),
        },
      });
  }
  if (!areas.length) throw Error("Date non disponible");
  return { common, areas, labels, tests };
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
        "line-color": "#392b20",
        "line-width": ["interpolate", ["linear"], ["zoom"], 1, 1.4, 6, 3],
        "line-opacity": 0.58,
      },
    });
    layer({
      id: "epoch-border",
      type: "line",
      layout: line,
      paint: {
        "line-color": "#ffe6b4",
        "line-width": ["interpolate", ["linear"], ["zoom"], 1, 0.65, 6, 1.5],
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
        "text-size": ["interpolate", ["linear"], ["zoom"], 1, 11, 6, 15],
        "text-padding": 6,
        "text-letter-spacing": 0.06,
        "text-max-width": 12,
      },
      paint: {
        "text-color": "#fff7e2",
        "text-halo-color": "#212421",
        "text-halo-width": 1.5,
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
