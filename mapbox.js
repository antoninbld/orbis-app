import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { hoverStyle, marker, steps } from "./palette.js";
import { mapColor, validToken } from "./map-config.js";

const iso = ["get", "iso_3166_1"];
// Keep the same data-driven shader when the last selection is cleared.
const match = (values) => [
  "match",
  iso,
  "__none__",
  "transparent",
  ...values,
  "transparent",
];
const boundary = {
  source: "orbis-countries",
  "source-layer": "country_boundaries",
  slot: "middle",
};
const worldview = [
  "all",
  ["==", ["get", "disputed"], "false"],
  [
    "any",
    ["==", ["get", "worldview"], "all"],
    ["in", "US", ["get", "worldview"]],
  ],
];
const zoomHome = () =>
  Math.log2((Math.min(innerHeight * 0.73, innerWidth * 0.76) * Math.PI) / 512);
const duration = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 680;

export function vectorGlobe(
  container,
  token,
  countries,
  tip,
  choose,
  report,
  ready,
  styled,
) {
  if (!validToken(token)) throw Error("Jeton public Mapbox invalide");
  const map = new mapboxgl.Map({
    container,
    accessToken: token,
    style: "mapbox://styles/mapbox/standard",
    projection: "globe",
    center: [-43, 24],
    zoom: zoomHome(),
    minZoom: 0.5,
    maxZoom: 16,
    language: "fr",
    antialias: true,
    config: {
      basemap: {
        lightPreset: "day",
        showPointOfInterestLabels: false,
        showTransitLabels: false,
        showRoadLabels: false,
        show3dObjects: false,
        colorWater: "#245679",
      },
    },
    attributionControl: false,
    logoPosition: "bottom-left",
  });
  map.addControl(
    new mapboxgl.AttributionControl({ compact: true }),
    "bottom-left",
  );
  let historical,
    ties,
    shared,
    pending,
    territory = "";
  function resetEpoch() {
    pending?.abort();
    pending = undefined;
    shared = undefined;
    ties?.dispose();
    ties = undefined;
    tip.classList.remove("tiesTip");
    historical?.dispose();
    historical = undefined;
    territory = "";
    mark("");
    tip.hidden = true;
  }
  async function setEpoch(year, onRelations) {
    if (!year) {
      resetEpoch();
      return;
    }
    if (!loaded || dead) throw Error("Globe en cours de chargement");
    pending?.abort();
    const job = new AbortController();
    pending = job;
    const path = "/epochs/atlas.js";
    const plugin = await import(/* @vite-ignore */ path);
    if (job.signal.aborted) return;
    const relationsPath = "/epochs/relations.js";
    const relations =
      year === 1914 && onRelations
        ? await import(/* @vite-ignore */ relationsPath)
        : null;
    if (job.signal.aborted) return;
    const raw = await plugin.prepare(year, job.signal, shared);
    const data = relations ? relations.politicalData(raw) : raw;
    if (dead || job.signal.aborted) return;
    pending = undefined;
    territory = "";
    mark("");
    shared = data.common;
    tip.hidden = true;
    if (ties) {
      ties.dispose();
      ties = undefined;
      historical.dispose();
      historical = undefined;
    }
    tip.classList.toggle("tiesTip", !!relations);
    if (relations && historical) {
      historical.dispose();
      historical = undefined;
    }
    if (historical) historical.replace(data);
    else historical = plugin.mount(map, data, lookup, steps);
    if (relations) ties = relations.activate(map, data, onRelations);
    else historical.update(props);
  }
  let props = {},
    loaded = false,
    dead = false,
    hover = "",
    lastPaint = "",
    lastMode = "",
    lastData = "",
    failed = false;
  const timer = setTimeout(
    () => fail("Mapbox ne répond pas. Vérifie la connexion et le jeton."),
    30000,
  );
  function fail(message) {
    if (dead || failed) return;
    failed = true;
    clearTimeout(timer);
    queueMicrotask(() => {
      if (!dead) report(message);
    });
  }
  map.on("error", ({ error }) => {
    if ([401, 403].includes(error?.status))
      fail(
        "Accès Mapbox refusé. Vérifie le jeton public et les URL autorisées.",
      );
    else if (!loaded && !map.isStyleLoaded())
      fail("Chargement de Mapbox impossible. Vérifie ton réseau et ton jeton.");
  });
  function paint() {
    if (!loaded || dead) return;
    const key = JSON.stringify([props.counts, props.selected, props.camps]);
    if (lastPaint !== key) {
      const pairs = [],
        selected = [],
        alliances = [],
        dots = [];
      for (const [id, c] of lookup) {
        const n = props.counts?.[id] || 0;
        if (props.selected?.includes(id))
          selected.push(id, mapColor(id, props, steps));
        if (props.camps?.[id] && props.selected?.includes(id))
          alliances.push(id, mapColor(id, props, steps));
        if (!n) continue;
        pairs.push(id, mapColor(id, { counts: props.counts }, steps));
        dots.push({
          type: "Feature",
          geometry: { type: "Point", coordinates: [c.x, c.y] },
          properties: marker(n),
        });
      }
      map.setPaintProperty("atlas-progress", "fill-color", match(pairs));
      map.setPaintProperty("atlas-fill", "fill-color", match(alliances));
      map.setPaintProperty("atlas-selected", "line-color", match(selected));
      map
        .getSource("orbis-notes")
        .setData({ type: "FeatureCollection", features: dots });
      if (hover && lastMode === props.mode) updateHover();
      lastPaint = key;
    }
    if (lastMode !== props.mode) {
      const dots = props.mode === "Connaissances";
      map.setPaintProperty(
        "atlas-progress",
        "fill-opacity",
        props.mode === "Progression" ? 0.73 : 0,
      );
      updateHover();
      for (const [layer, alpha] of [
        ["atlas-light", 0.98],
        ["atlas-rim", 0.92],
        ["atlas-dot", 1],
        ["atlas-spark", 0.92],
      ]) {
        const fade = dots
          ? ["interpolate", ["linear"], ["zoom"], 4, alpha, 6, 0]
          : 0;
        map.setPaintProperty(layer, "circle-opacity", fade);
        if (layer === "atlas-dot")
          map.setPaintProperty(layer, "circle-stroke-opacity", fade);
      }
      lastMode = props.mode;
    }
    const features = (props.layers || []).map(
      ({ geometry, properties: p }) => ({
        type: "Feature",
        geometry,
        properties: { label: p.label, type: p.type, schema: !!p.schema },
      }),
    );
    const dataKey = JSON.stringify(features);
    if (lastData !== dataKey) {
      map
        .getSource("orbis-events")
        .setData({ type: "FeatureCollection", features });
      lastData = dataKey;
    }
    if (!ties) historical?.update(props);
    if (hover) label();
  }
  const lookup = new Map();
  for (const c of countries) if (!lookup.has(c.id)) lookup.set(c.id, c);
  function label() {
    const n = props.counts?.[hover] || 0;
    tip.textContent =
      (territory ? territory + " · Aujourd’hui, " : "") +
      `${lookup.get(hover).n} · ${n} fiche${n > 1 ? "s" : ""}`;
  }
  function mark(id) {
    if (id === hover) {
      if (!id) tip.hidden = true;
      return;
    }
    hover = id;
    tip.hidden = !id;
    map.getCanvas().style.cursor = id ? "pointer" : "";
    if (props.mode !== "Exploration") updateHover();
    if (id) label();
  }
  function updateHover() {
    const style = hoverStyle(props.mode, props.counts?.[hover]);
    const filter = (target) => [
      "all",
      worldview,
      ["==", iso, style === target ? hover : ""],
    ];
    for (const layer of ["atlas-hover", "atlas-edge"])
      map.setFilter(layer, filter("turquoise"));
    for (const layer of ["atlas-border", "atlas-highlight"])
      map.setFilter(layer, filter("outline"));
  }
  function countryAt(point) {
    const id = map.queryRenderedFeatures(point, { layers: ["atlas-fill"] })[0]
      ?.properties?.iso_3166_1;
    return lookup.get(id);
  }
  map.once("style.load", () => {
    if (dead || failed) return;
    try {
      map.setProjection("globe");
      map.setFog({
        color: "#c8e5f6",
        "high-color": "#4684bb",
        "space-color": "#060e1a",
        "star-intensity": 0.21,
        "horizon-blend": 0.025,
      });
      map.addSource("orbis-countries", {
        type: "vector",
        url: "mapbox://mapbox.country-boundaries-v1",
      });
      const fade = { duration: duration() ? 360 : 0, delay: 0 };
      map.addLayer({
        ...boundary,
        id: "atlas-progress",
        type: "fill",
        filter: worldview,
        paint: {
          "fill-color": match([]),
          "fill-outline-color": "transparent",
          "fill-opacity": 0,
          "fill-opacity-transition": fade,
        },
      });
      map.addLayer({
        ...boundary,
        id: "atlas-fill",
        type: "fill",
        filter: worldview,
        paint: {
          "fill-color": match([]),
          "fill-outline-color": "transparent",
          "fill-opacity": 0.46,
        },
      });
      map.addLayer({
        ...boundary,
        id: "atlas-selected",
        type: "line",
        filter: worldview,
        layout: { "line-join": "round" },
        paint: { "line-color": match([]), "line-width": 2.4, "line-blur": 0.4 },
      });
      map.addSource("orbis-notes", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });
      const radius = ["get", "radius"],
        color = ["get", "color"];
      for (const [id, fill, size, blur] of [
        ["atlas-light", color, ["*", radius, 2.4], 0.73],
        ["atlas-rim", "#512d1b", ["+", radius, 2.6], 0.13],
        ["atlas-dot", color, radius, 0],
        ["atlas-spark", "#fff8dd", ["*", radius, 0.35], 0.45],
      ]) {
        map.addLayer({
          id,
          source: "orbis-notes",
          type: "circle",
          slot: "middle",
          paint: {
            "circle-color": fill,
            "circle-radius": size,
            "circle-blur": blur,
            "circle-stroke-width": id === "atlas-dot" ? 1.5 : 0,
            "circle-stroke-color": "#fff6db",
            "circle-opacity": 0,
            "circle-stroke-opacity": 0,
            "circle-opacity-transition": fade,
            "circle-stroke-opacity-transition": fade,
          },
        });
      }
      const inactive = ["all", worldview, ["==", iso, ""]];
      map.addLayer({
        ...boundary,
        id: "atlas-hover",
        type: "fill",
        filter: inactive,
        paint: {
          "fill-color": "#00e2cd",
          "fill-opacity": [
            "interpolate",
            ["linear"],
            ["zoom"],
            2,
            0.76,
            6,
            0.47,
            10,
            0.16,
            14,
            0.075,
          ],
        },
      });
      map.addLayer({
        ...boundary,
        id: "atlas-edge",
        type: "line",
        filter: inactive,
        paint: {
          "line-color": "#96fff5",
          "line-width": 1.8,
          "line-opacity": 0.98,
        },
      });
      for (const [id, color, width] of [
        ["atlas-border", "#64152c", 4],
        ["atlas-highlight", "#fff2df", 1.5],
      ]) {
        map.addLayer({
          ...boundary,
          id,
          type: "line",
          filter: inactive,
          layout: { "line-join": "round" },
          paint: {
            "line-color": color,
            "line-width": width,
            "line-opacity": 0.96,
          },
        });
      }
      map.addSource("orbis-events", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });
      const events = { source: "orbis-events", slot: "top" };
      map.addLayer({
        ...events,
        id: "atlas-path",
        type: "line",
        filter: ["==", ["geometry-type"], "LineString"],
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-width": 3,
          "line-color": [
            "match",
            ["get", "type"],
            "route",
            "#07b9cf",
            "#c06b21",
          ],
          "line-dasharray": [
            "case",
            ["==", ["get", "schema"], true],
            ["literal", [3, 2]],
            ["literal", [1, 0]],
          ],
        },
      });
      map.addLayer({
        ...events,
        id: "atlas-arrow",
        type: "symbol",
        filter: ["==", ["get", "type"], "mouvement"],
        layout: {
          "symbol-placement": "line",
          "symbol-spacing": 80,
          "text-field": "▶",
          "text-size": 17,
          "text-keep-upright": false,
          "text-allow-overlap": true,
        },
        paint: {
          "text-color": "#a54b04",
          "text-halo-color": "#ffe1a6",
          "text-halo-width": 1,
        },
      });
      const points = ["==", ["geometry-type"], "Point"];
      map.addLayer({
        ...events,
        id: "atlas-point",
        type: "circle",
        filter: points,
        paint: {
          "circle-color": "#ffc276",
          "circle-radius": 6,
          "circle-stroke-width": 2,
          "circle-stroke-color": "#412509",
        },
      });
      map.addLayer({
        ...events,
        id: "atlas-place",
        type: "symbol",
        filter: points,
        layout: {
          "text-field": ["get", "label"],
          "text-offset": [0, 1.3],
          "text-size": 14,
        },
        paint: {
          "text-color": "#231805",
          "text-halo-color": "#fffaed",
          "text-halo-width": 1.6,
        },
      });
      loaded = true;
      styled?.();
      paint();
      map.on("mousemove", (e) => {
        if (map.isMoving()) return;
        if (ties) return ties.move(e.point, countryAt(e.point), tip);
        if (historical) territory = historical.nameAt(e.point);
        mark(countryAt(e.point)?.id || "");
        if (historical) {
          if (hover) label();
          else {
            tip.hidden = !territory;
            tip.textContent = territory;
          }
        }
        tip.style.left = `${Math.min(innerWidth - 225, e.point.x + 16)}px`;
        tip.style.top = `${Math.min(innerHeight - 48, e.point.y + 15)}px`;
      });
      function leave() {
        ties?.leave();
        mark("");
        tip.hidden = true;
      }
      map.on("mouseout", leave);
      map.on("movestart", leave);
      map.on("click", (e) => {
        if (
          ties &&
          !props.placing &&
          !e.originalEvent?.shiftKey &&
          ties.click(e.point)
        ) {
          tip.hidden = true;
          return;
        }
        const c = countryAt(e.point);
        if (c) choose(c, e.lngLat.wrap().toArray());
      });
    } catch {
      fail("Impossible de préparer les couches Mapbox.");
    }
  });
  map.once("load", () => {
    if (!failed && loaded && !dead) {
      clearTimeout(timer);
      ready();
    }
  });
  function fly(v) {
    const z =
      v.zoom ??
      zoomHome() +
        Math.log2(v.k) +
        (v.k >= 4 ? 3 : v.k > 1.8 ? 1.5 : v.k > 1 ? 0.75 : 0);
    map.easeTo({
      center: [v.x, v.y],
      zoom: z,
      bearing: v.bearing ?? 0,
      pitch: v.pitch ?? 0,
      padding: {
        top: 0,
        bottom: 0,
        left: 0,
        right: Math.round(innerWidth * (1 - 2 * v.f)),
      },
      duration: duration(),
    });
  }
  return {
    setEpoch,
    update(p) {
      props = p;
      paint();
    },
    get() {
      const c = map.getCenter();
      return {
        x: c.lng,
        y: c.lat,
        zoom: map.getZoom(),
        pitch: map.getPitch(),
        bearing: map.getBearing(),
        f: (1 - map.getPadding().right / innerWidth) / 2,
      };
    },
    fly,
    zoom(n) {
      map.zoomTo(map.getZoom() + Math.log2(n) * 1.8, {
        duration: duration() / 2,
      });
    },
    dispose() {
      pending?.abort();
      dead = true;
      tip.classList.remove("tiesTip");
      clearTimeout(timer);
      tip.hidden = true;
      map.remove();
    },
  };
}
