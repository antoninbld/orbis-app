import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { steps } from "./palette.js";
import { mapColor, validToken } from "./map-config.js";

const iso = ["get", "iso_3166_1"];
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
  let props = {},
    loaded = false,
    dead = false,
    hover = "",
    lastPaint = "",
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
    const ids = new Set([
      ...Object.keys(props.counts || {}),
      ...(props.selected || []),
    ]);
    const pairs = [];
    for (const id of ids) {
      const color = mapColor(id, props, steps);
      if (color) pairs.push(id, color);
    }
    const key = JSON.stringify(pairs);
    if (lastPaint !== key) {
      const clear = "rgba(0,0,0,0)";
      map.setPaintProperty(
        "atlas-fill",
        "fill-color",
        pairs.length ? ["match", iso, ...pairs, clear] : clear,
      );
      lastPaint = key;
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
    if (hover) label();
  }
  const lookup = new Map();
  for (const c of countries) if (!lookup.has(c.id)) lookup.set(c.id, c);
  function label() {
    const n = props.counts?.[hover] || 0;
    tip.textContent = `${lookup.get(hover).n} · ${n} fiche${n > 1 ? "s" : ""}`;
  }
  function mark(id) {
    if (id === hover) return;
    hover = id;
    tip.hidden = !id;
    map.getCanvas().style.cursor = id ? "pointer" : "";
    const filter = ["all", worldview, ["==", iso, id]];
    for (const layer of ["atlas-hover", "atlas-edge"])
      map.setFilter(layer, filter);
    if (id) label();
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
      map.addLayer({
        ...boundary,
        id: "atlas-fill",
        type: "fill",
        filter: worldview,
        paint: {
          "fill-color": "transparent",
          "fill-opacity": [
            "interpolate",
            ["linear"],
            ["zoom"],
            2,
            0.81,
            5,
            0.57,
            9,
            0.18,
            12,
            0.06,
          ],
        },
      });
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
        mark(countryAt(e.point)?.id || "");
        tip.style.left = `${Math.min(innerWidth - 225, e.point.x + 16)}px`;
        tip.style.top = `${Math.min(innerHeight - 48, e.point.y + 15)}px`;
      });
      map.on("mouseout", () => mark(""));
      map.on("movestart", () => mark(""));
      map.on("click", (e) => {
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
      dead = true;
      clearTimeout(timer);
      tip.hidden = true;
      map.remove();
    },
  };
}
