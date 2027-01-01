import { hoverStyle, marker, progression } from "./palette.js";
import {
  WebGLRenderer,
  OrthographicCamera,
  PlaneGeometry,
  Mesh,
  Scene,
  ShaderMaterial,
  TextureLoader,
  DataTexture,
  NearestFilter,
  RepeatWrapping,
} from "three";
import earth from "./assets/earth.webp";
import mask from "./assets/mask.png";
import atlas from "./assets/atlas.json";
export const { countries, cities } = atlas;
const rad = Math.PI / 180,
  { cos, sin, asin, atan2, sqrt, min, max } = Math;
const shader = `
uniform sampler2D earth,mask,palette;
uniform vec2 size,center,angle;
uniform float radius, hovered;
uniform bool outline;
float land(vec2 uv){return texture2D(mask,uv).r;}
void main(){
 vec2 p=(gl_FragCoord.xy-center)/radius;
 float d=length(p);
 if(d>1.0){float k=(d-1.)*min(1.7,radius/350.);
 gl_FragColor=vec4(.31,.66,1.,.52*exp(-k*125.)+.115*exp(-k*14.));return;}
 float z=sqrt(1.-d*d);
 float c=cos(angle.y),s=sin(angle.y);
 vec2 uv=vec2((atan(p.x,z*c-p.y*s)+angle.x)/6.2831853+.5,asin(clamp(p.y*c+z*s,-1.,1.))/3.14159265+.5);
 vec3 col=texture2D(earth,uv).rgb;
 float id=land(uv);
 vec4 tint=texture2D(palette,vec2((id*255.+.5)/256.,.5));
 float relief=dot(col,vec3(.299,.587,.114));
 bool focus=abs(id*255.-hovered)<.5;
 vec2 dx=dFdx(uv)*1.6,dy=dFdy(uv)*1.6;
 if(land(uv+dx*.42)!=id||land(uv+dy*.42)!=id)col=mix(col,vec3(.94,.88,.72),.42);
 float light=dot(vec3(p,z),normalize(vec3(-.44,.48,.87)));
 col*=.37+.65*smoothstep(-.4,.85,light);
 col+=vec3(.28,.62,.94)*pow(1.-z,3.8)*(.65+.4*light);
 if(tint.a>.993){
   if(tint.a==1.)col=mix(col,tint.rgb,.46);
   if(land(uv+dx)!=id || land(uv-dx)!=id || land(uv+dy)!=id || land(uv-dy)!=id) col=tint.rgb;
 }else col=mix(col,tint.rgb,tint.a);
 if(focus && outline){
   if(land(uv+dx*1.8)!=id || land(uv-dx*1.8)!=id || land(uv+dy*1.8)!=id || land(uv-dy*1.8)!=id)
     col=vec3(.39,.08,.17);
   if(land(uv+dx*.7)!=id || land(uv-dx*.7)!=id || land(uv+dy*.7)!=id || land(uv-dy*.7)!=id)
     col=vec3(1.,.95,.87);
 }else if(focus){
   col=mix(col,vec3(.0,.89,.83)*(.75+.32*relief),.86);
   if(land(uv+dx)!=id || land(uv-dx)!=id || land(uv+dy)!=id || land(uv-dy)!=id)
     col=vec3(.63,1.,.98);
 }
 gl_FragColor=vec4(col,1.);
}`;
export function globe(el, canvas, tip, select, progress, failure) {
  const renderer = new WebGLRenderer({
      canvas: el,
      alpha: true,
      premultipliedAlpha: false,
    }),
    ctx = canvas.getContext("2d");
  const scene = new Scene(),
    camera = new OrthographicCamera(-1, 1, 1, -1, 0, 2);
  const bytes = new Uint8Array(1024),
    palette = new DataTexture(bytes, 256, 1);
  let frame = 0,
    dead = false,
    ids,
    props = {},
    w,
    h,
    dpr,
    drag,
    vx = 0,
    vy = 0,
    hover,
    anim;
  const home = { x: -43, y: 24, k: 1, f: 0.5 };
  const view = { ...home };
  const draw = () => {
    if (!dead && !frame) frame = requestAnimationFrame(render);
  };
  let textures = 0;
  function textureLoaded() {
    if (dead) return;
    if (++textures === 1) progress?.(20);
    draw();
  }
  const textureError = () => {
    if (!dead) failure?.();
  };
  const loader = new TextureLoader(),
    tex = loader.load(earth, textureLoaded, undefined, textureError),
    map = loader.load(
      mask,
      (t) => {
        const a = document.createElement("canvas"),
          im = t.image;
        a.width = im.width;
        a.height = im.height;
        const c = a.getContext("2d");
        c.drawImage(im, 0, 0);
        ids = c.getImageData(0, 0, a.width, a.height).data;
        textureLoaded();
      },
      undefined,
      textureError,
    );
  tex.wrapS = map.wrapS = RepeatWrapping;
  map.minFilter = map.magFilter = NearestFilter;
  map.generateMipmaps = false;
  const u = {
    earth: { value: tex },
    mask: { value: map },
    palette: { value: palette },
    size: { value: [1, 1] },
    angle: { value: [0, 0] },
    radius: { value: 1 },
    hovered: { value: -1 },
    outline: { value: false },
    center: { value: [0, 0] },
  };
  const m = new ShaderMaterial({
    uniforms: u,
    vertexShader: "void main(){gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: shader,
  });
  const mesh = new Mesh(new PlaneGeometry(2, 2), m);
  scene.add(mesh);
  function resize() {
    w = innerWidth;
    h = innerHeight;
    dpr = min(devicePixelRatio, 1.6);
    renderer.setSize(w * dpr, h * dpr, false);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);
    draw();
  }
  function radius() {
    return min(h * 0.393, w * 0.38) * view.k;
  }
  function project(x, y) {
    const a = (x - view.x) * rad,
      b = y * rad,
      c = view.y * rad,
      r = radius(),
      q = cos(a) * cos(b);
    return [
      w * view.f + r * sin(a) * cos(b),
      h * 0.5 - r * (sin(b) * cos(c) - q * sin(c)),
      q * cos(c) + sin(b) * sin(c),
    ];
  }
  function pick(e, withLocation = false) {
    if (!ids) return;
    const x = (e.clientX - w * view.f) / radius(),
      y = (h * 0.5 - e.clientY) / radius(),
      c = view.y * rad;
    if (x * x + y * y >= 1) return;
    const z = sqrt(1 - x * x - y * y),
      lon = view.x + atan2(x, z * cos(c) - y * sin(c)) / rad,
      lat = asin(y * cos(c) + z * sin(c)) / rad;
    const i =
      ids[
        4 *
          (Math.floor((((((lon + 180) % 360) + 360) % 360) / 360) * 6144) +
            6144 * Math.floor(((90 - lat) / 180) * 3072))
      ];
    const picked = countries.find((a) => a.i === i);
    return withLocation
      ? [picked, [((((lon + 180) % 360) + 360) % 360) - 180, lat]]
      : picked;
  }
  let coverage = 0,
    dots = 0,
    lastTime = 0;
  function render(now) {
    frame = 0;
    if (anim) {
      const t = min(1, (now - anim.t) / 650);
      for (const key in home)
        view[key] =
          anim.a[key] + (anim.b[key] - anim.a[key]) * t * t * (3 - 2 * t);
      if (t < 1) draw();
      else anim = null;
    } else if (!drag && Math.abs(vx) + Math.abs(vy) > 0.006) {
      vx *= 0.91;
      vy *= 0.91;
      view.x += vx;
      view.y = max(-89, min(89, view.y + vy));
      draw();
    }
    const r = radius();
    const step = matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 1
      : min(32, now - lastTime) / 360;
    lastTime = now;
    function fade(level, active) {
      const next = active ? min(1, level + step) : max(0, level - step);
      if (next !== Number(active)) draw();
      return next;
    }
    coverage = fade(coverage, props.mode === "Progression");
    dots = fade(dots, props.mode === "Connaissances");
    bytes.fill(0);
    for (const a of countries) {
      const n = props.counts?.[a.id] || 0,
        idx = props.selected?.indexOf(a.id) ?? -1;
      if (idx < 0 && (!coverage || !n)) continue;
      bytes.set(
        idx >= 0
          ? props.camps?.[a.id] === 2
            ? [110, 196, 241, 255]
            : [255, 157, 48, 255]
          : progression(n),
        4 * a.i,
      );
      // Alpha 254 marks selection and 255 marks alliances. Lower values are fill opacity.
      bytes[4 * a.i + 3] =
        idx < 0 ? 186 * coverage : props.camps?.[a.id] ? 255 : 254;
    }
    if (hover) {
      const count = props.counts?.[hover.id] || 0;
      tip.textContent = `${hover.n} · ${count} fiche${count > 1 ? "s" : ""}`;
    }
    const style = hoverStyle(props.mode, props.counts?.[hover?.id]);
    u.hovered.value = style === "none" ? -1 : (hover?.i ?? -1);
    u.outline.value = style === "outline";
    palette.needsUpdate = true;
    u.radius.value = r * dpr;
    u.angle.value = [view.x * rad, view.y * rad];
    u.center.value = [w * view.f * dpr, h * 0.5 * dpr];
    renderer.render(scene, camera);
    if (textures === 2) {
      textures++;
      progress?.(35);
    }
    ctx.clearRect(0, 0, w, h);
    const labels = [];
    if (dots && view.k < 6) {
      ctx.save();
      ctx.globalAlpha = dots * min(1, (6 - view.k) / 2);
      for (const a of countries) {
        const dot = marker(props.counts?.[a.id]);
        if (!dot) continue;
        const [x, y, z] = project(a.x, a.y);
        if (z < 0.13) continue;
        const r = dot.radius;
        const glow = ctx.createRadialGradient(x, y, r, x, y, r * 2.4);
        glow.addColorStop(0, dot.color);
        glow.addColorStop(1, dot.color + "00");
        const disc = (size, fill) => {
          ctx.fillStyle = fill;
          ctx.beginPath();
          ctx.arc(x, y, size, 0, Math.PI * 2);
          ctx.fill();
        };
        disc(r * 2.4, glow);
        disc(r + 2.6, "#512d1b");
        disc(r + 1.5, "#fff6db");
        disc(r, dot.color);
        disc(r * 0.28, "#fff8dd");
        labels.push([x, y, dot.radius]);
      }
      ctx.restore();
    }
    function label(a, type) {
      let [x, y, z] = project(a.x, a.y);
      if (type === 1 && dots && view.k < 6 && props.counts?.[a.id]) y -= 31;
      if (z < 0.32 || x < 15 || x > w - 15 || y < 85 || y > h - 65) return;
      const l =
        type === 1
          ? (
              { CD: "R.D. Congo", CN: "Chine", GB: "Royaume-Uni" }[a.id] || a.n
            ).toUpperCase()
          : a.n;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font =
        type === 1
          ? "600 11px Inter Variable, sans-serif"
          : type === 2
            ? "italic 16px Georgia"
            : "12px sans-serif";
      ctx.letterSpacing = type === 1 ? "1.65px" : type === 2 ? "2px" : "0px";
      const b = ctx.measureText(l).width / 2 + 9;
      if (
        Math.hypot(Math.abs(x - w * view.f) + b, y - h * 0.5) >
        radius() * 0.994
      )
        return;
      if (
        labels.some(
          ([xx, yy, bb]) => Math.abs(x - xx) < b + bb && Math.abs(y - yy) < 26,
        )
      )
        return;
      labels.push([x, y, b]);
      ctx.shadowColor = "#080e13";
      ctx.shadowBlur = 4;
      ctx.fillStyle = type === 2 ? "#ffffffab" : "#fffdf4";
      if (!type) {
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
        y += 13;
      }
      ctx.fillText(l, x, y);
      if (type === 1) ctx.fillText(l, x, y);
      ctx.shadowBlur = 0;
    }
    for (const f of props.layers || []) {
      const point = f.geometry.type === "Point",
        coords = point ? [f.geometry.coordinates] : f.geometry.coordinates;
      let prev;
      ctx.strokeStyle = ctx.fillStyle =
        f.properties.type === "route" ? "#65f2ee" : "#ffce7b";
      ctx.lineWidth = 2;
      ctx.setLineDash(f.properties.schema ? [5, 4] : []);
      for (const p of coords) {
        const [x, y, z] = project(...p);
        if (z <= 0) {
          prev = null;
          continue;
        }
        if (point) {
          ctx.beginPath();
          ctx.arc(x, y, 6, 0, 7);
          ctx.fill();
          ctx.strokeStyle = "#422810";
          ctx.stroke();
          label({ n: f.properties.label, x: p[0], y: p[1] }, 2);
        }
        if (prev) {
          ctx.beginPath();
          ctx.moveTo(...prev);
          ctx.lineTo(x, y);
          ctx.stroke();
          if (f.properties.type === "mouvement") {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(atan2(y - prev[1], x - prev[0]));
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(-12, 5);
            ctx.lineTo(-12, -5);
            ctx.fill();
            ctx.restore();
          }
        }
        prev = [x, y];
      }
    }
    ctx.setLineDash([]);
    for (const a of countries) if (props.selected?.includes(a.id)) label(a, 1);
    if (view.k < 1.6) label({ x: -36, y: 19, n: "Océan Atlantique" }, 2);
    for (const a of countries)
      if (
        view.k < 1.35
          ? [
              "US",
              "BR",
              "MX",
              "CA",
              "AR",
              "ES",
              "FR",
              "DZ",
              "NG",
              "ZA",
              "EG",
              "AU",
              "CN",
              "IN",
              "RU",
              "JP",
              "PE",
              "SD",
              "CD",
              "MA",
              "GB",
              "CO",
            ].includes(a.id)
          : a.p > 32000000 / view.k ** 3 || view.k > 5
      )
        label(a, 1);
    if (view.k > 1.65)
      for (const a of cities)
        if (a.cap || a.p > 40000000 / view.k ** 3) label(a, 0);
  }
  function fly(b) {
    clear();
    anim = {
      a: { ...view },
      b: { ...view, ...b },
      t:
        performance.now() -
        (matchMedia("(prefers-reduced-motion: reduce)").matches ? 700 : 0),
    };
    anim.b.x =
      view.x + (((((anim.b.x - view.x + 180) % 360) + 360) % 360) - 180);
    draw();
  }
  function clear() {
    anim = null;
    vx = vy = 0;
    hover = null;
    tip.hidden = true;
    draw();
  }
  function zoom(n) {
    clear();
    view.k = max(0.65, min(32, view.k * n));
  }
  el.onwheel = (e) => {
    e.preventDefault();
    zoom(Math.exp(-e.deltaY * 0.0013));
  };
  el.onpointerdown = (e) => {
    clear();
    el.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, d: 0 };
  };
  el.onpointermove = (e) => {
    if (drag) {
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      drag.d += Math.abs(dx) + Math.abs(dy);
      drag.x = e.clientX;
      drag.y = e.clientY;
      vx = (-dx * 53) / radius();
      vy = (dy * 53) / radius();
      view.x += vx;
      view.y = max(-89, min(89, view.y + vy));
      draw();
      return;
    }
    hover = pick(e);
    tip.hidden = !hover;
    el.style.cursor = hover ? "pointer" : "grab";
    if (hover) {
      tip.style.left = `${min(w - 225, e.clientX + 16)}px`;
      tip.style.top = `${e.clientY + 15}px`;
    }
    draw();
  };
  el.onpointerup = (e) => {
    const [a, ll] = pick(e, true) || [];
    if (drag?.d < 5 && a) select(a, ll);
    drag = null;
    draw();
  };
  el.onpointercancel = () => {
    drag = null;
    clear();
  };
  el.onpointerleave = () => {
    hover = null;
    tip.hidden = true;
    draw();
  };
  resize();
  window.addEventListener("resize", resize);
  document.fonts.ready.then(draw);
  return {
    update(p) {
      props = p;
      draw();
    },
    fly,
    zoom,
    home: () => fly({ ...home, f: view.f }),
    get: () => ({ ...view }),
    dispose() {
      dead = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      for (const x of [map, tex, m, mesh.geometry, palette, renderer])
        x.dispose();
    },
  };
}
