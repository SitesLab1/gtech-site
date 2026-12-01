// GTECH: cena 3D "Como funciona" (câmara fria em corte, sensor -> controlador -> painel -> alerta).
// Tudo é função do tempo (hf-seek). Sem Math.random: ruído vem de um PRNG com semente.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const W = 1920, H = 1080, DURATION = 20;
// Etapas (segundos) — a página usa os mesmos tempos para os rótulos em HTML.
const T = { intro: 0, sensor: 3.5, ctrl: 7.5, panel: 12, alert: 16 };
const BLUE = 0x087bff, AMBER = 0xffa31a;

// ---------- utilidades determinísticas ----------
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const smoother = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const lerp = (a, b, k) => a + (b - a) * k;

function fbm(w, h, seed, oct = 5, base = 4) {
  const out = new Float32Array(w * h);
  const rnd = mulberry32(seed);
  let amp = 1, tot = 0;
  for (let o = 0; o < oct; o++) {
    const gs = base << o;
    const grid = new Float32Array((gs + 1) * (gs + 1));
    for (let i = 0; i < grid.length; i++) grid[i] = rnd();
    for (let y = 0; y < h; y++) {
      const fy = (y / h) * gs, iy = Math.floor(fy), ty = smooth(fy - iy);
      for (let x = 0; x < w; x++) {
        const fx = (x / w) * gs, ix = Math.floor(fx), tx = smooth(fx - ix);
        const a = grid[iy * (gs + 1) + ix], b = grid[iy * (gs + 1) + ix + 1];
        const c = grid[(iy + 1) * (gs + 1) + ix], d = grid[(iy + 1) * (gs + 1) + ix + 1];
        out[y * w + x] += amp * lerp(lerp(a, b, tx), lerp(c, d, tx), ty);
      }
    }
    tot += amp; amp *= 0.5;
  }
  for (let i = 0; i < out.length; i++) out[i] /= tot;
  return out;
}

// Cria mapa de cor, rugosidade e relevo a partir de uma função por pixel.
function makeMaps(w, h, fn, { repeat = [1, 1] } = {}) {
  const mk = () => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  const cc = mk(), cr = mk(), cb = mk();
  const gc = cc.getContext("2d"), gr = cr.getContext("2d"), gb = cb.getContext("2d");
  const ic = gc.createImageData(w, h), ir = gr.createImageData(w, h), ib = gb.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4;
      const p = fn(x, y, w, h);
      ic.data[o] = p.r; ic.data[o + 1] = p.g; ic.data[o + 2] = p.b; ic.data[o + 3] = 255;
      const rg = Math.round(clamp(p.rough) * 255);
      ir.data[o] = rg; ir.data[o + 1] = rg; ir.data[o + 2] = rg; ir.data[o + 3] = 255;
      const bu = Math.round(clamp(p.bump) * 255);
      ib.data[o] = bu; ib.data[o + 1] = bu; ib.data[o + 2] = bu; ib.data[o + 3] = 255;
    }
  }
  gc.putImageData(ic, 0, 0); gr.putImageData(ir, 0, 0); gb.putImageData(ib, 0, 0);
  const tex = (c, srgb) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.anisotropy = 8;
    return t;
  };
  return { map: tex(cc, true), roughnessMap: tex(cr, false), bumpMap: tex(cb, false) };
}

function canvasTexture(w, h, draw, srgb = true) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d"); draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  return t;
}

// ---------- renderer ----------
const canvas = document.getElementById("gl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x04070a);
scene.fog = new THREE.FogExp2(0x0a1118, 0.07);

const camera = new THREE.PerspectiveCamera(32, W / H, 0.05, 40);

RectAreaLightUniformsLib.init();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.12;

// ---------- sala ----------
const ROOM = { x0: -4.2, x1: 4.2, z0: -3, z1: 3.4, h: 3.2 };
const RW = ROOM.x1 - ROOM.x0, RD = ROOM.z1 - ROOM.z0;

function wallMaps(grime, seed, repeatX) {
  const n = fbm(512, 1024, seed, 6, 3);
  return makeMaps(512, 1024, (x, y, w, h) => {
    const v = n[y * w + x];
    let g = 0.62 + 0.38 * v;
    const yy = y / h; // 0 topo, 1 chão
    if (grime) g *= 1 - 0.5 * smooth((yy - 0.68) / 0.32) * (0.6 + 0.8 * v);
    g *= 1 - 0.25 * smooth((0.1 - yy) / 0.1);
    // juntas finas entre painéis, sem faixas largas
    let seam = 0;
    const d = Math.min(x, w - 1 - x);
    if (d < 1.5) seam = 1; else if (d < 4) seam = 0.25;
    const rib = Math.abs(((x / w) * 6) % 1 - 0.5);
    const ribv = rib > 0.47 ? 0.5 : 0;
    // manchas de umidade e sujeira em veios verticais
    const streak = 0.5 + 0.5 * Math.sin(x * 0.9 + v * 9);
    g *= 1 - 0.09 * streak * smooth((yy - 0.25) / 0.6) * v;
    g *= 1 - 0.4 * seam - 0.025 * ribv;
    // travas (cam-lock) nas juntas dos painéis
    const dxs = Math.min(x, w - 1 - x);
    let lock = 0;
    for (const ly of [0.18, 0.5, 0.82]) {
      const dy = (y - h * ly) * (512 / 1024) * 1.0;
      const rr = Math.sqrt(dxs * dxs + dy * dy);
      if (rr < 9) lock = Math.max(lock, rr > 6 ? 0.55 : 0.25);
    }
    g *= 1 - 0.35 * lock;
    const r = 150 * g, gg = 160 * g, b = 170 * g;
    return { r, g: gg, b, rough: 0.5 + 0.28 * v + 0.15 * seam, bump: 0.65 + 0.2 * v - 0.5 * seam - 0.12 * ribv };
  }, { repeat: [repeatX, 1] });
}

const wallMat = new THREE.MeshStandardMaterial({ ...wallMaps(true, 11, 8.4), roughness: 1, metalness: 0.0, bumpScale: 2.5 });
const wallSideMat = new THREE.MeshStandardMaterial({ ...wallMaps(true, 12, 6.4), roughness: 1, metalness: 0.0, bumpScale: 2.5 });
const ceilMat = new THREE.MeshStandardMaterial({ ...wallMaps(false, 13, 8.4), roughness: 1, metalness: 0.0, bumpScale: 2.5, color: 0xcfd6dc });

const floorN = fbm(1024, 768, 21, 6, 3);
const floorN2 = fbm(1024, 768, 22, 3, 6);
const floorMaps = makeMaps(1024, 768, (x, y, w, h) => {
  const v = floorN[y * w + x], v2 = floorN2[y * w + x];
  let g = 0.5 + 0.4 * v;
  const jx = (x / w) * (RW / 3), jy = (y / h) * (RD / 3);
  const j = Math.min(Math.abs(jx - Math.round(jx)) * 3, Math.abs(jy - Math.round(jy)) * 3);
  const joint = j < 0.012 ? 1 : 0;
  g *= 1 - 0.5 * joint;
  const wet = smooth((v2 - 0.52) / 0.12);
  g *= 1 - 0.18 * wet;
  const c = 92 * g;
  return { r: c * 0.97, g: c * 1.0, b: c * 1.06, rough: 0.46 + 0.3 * v - 0.4 * wet - 0.2 * joint * 0, bump: 0.5 + 0.35 * v - 0.4 * joint };
});
const floorMat = new THREE.MeshPhysicalMaterial({ ...floorMaps, roughness: 1, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.3, bumpScale: 1.4 });

function addPlane(w, h, mat, pos, rot) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(...pos); m.rotation.set(...rot);
  m.receiveShadow = true; scene.add(m); return m;
}
const cx = (ROOM.x0 + ROOM.x1) / 2, cz = (ROOM.z0 + ROOM.z1) / 2;
addPlane(RW, RD, floorMat, [cx, 0, cz], [-Math.PI / 2, 0, 0]);
addPlane(RW, RD, ceilMat, [cx, ROOM.h, cz], [Math.PI / 2, 0, 0]);
addPlane(RW, ROOM.h, wallMat, [cx, ROOM.h / 2, ROOM.z0], [0, 0, 0]);
addPlane(RW, ROOM.h, wallMat, [cx, ROOM.h / 2, ROOM.z1], [0, Math.PI, 0]);
addPlane(RD, ROOM.h, wallSideMat, [ROOM.x0, ROOM.h / 2, cz], [0, Math.PI / 2, 0]);
addPlane(RD, ROOM.h, wallSideMat, [ROOM.x1, ROOM.h / 2, cz], [0, -Math.PI / 2, 0]);

// ---------- materiais de equipamento ----------
const dirtN = fbm(512, 512, 31, 6, 3);
const dirtMaps = (r, g, b, seed, streak = 0.35) => {
  const n = fbm(512, 512, seed, 6, 3);
  return makeMaps(512, 512, (x, y, w, h) => {
    const v = n[y * w + x];
    const s = 0.7 + 0.3 * Math.sin(x * 0.07 + v * 4);
    const k = 1 - streak * smooth((y / h - 0.4) / 0.6) * v - 0.1 * (1 - s);
    return { r: r * k, g: g * k, b: b * k, rough: 0.4 + 0.4 * v, bump: 0.5 + 0.2 * v };
  });
};
const steel = new THREE.MeshStandardMaterial({ color: 0xbfc6cc, metalness: 1, roughness: 0.38, envMapIntensity: 1.2 });
const darkSteel = new THREE.MeshStandardMaterial({ color: 0x5b6269, metalness: 1, roughness: 0.45, envMapIntensity: 1.0 });
const blackPlastic = new THREE.MeshStandardMaterial({ color: 0x0b0d10, roughness: 0.55, metalness: 0.1 });
const blackFoam = new THREE.MeshStandardMaterial({ color: 0x07080a, roughness: 0.85, metalness: 0 });
const copper = new THREE.MeshStandardMaterial({ color: 0xb06a45, metalness: 1, roughness: 0.35 });
const evapMat = new THREE.MeshStandardMaterial({ ...dirtMaps(222, 228, 233, 41), roughness: 1, metalness: 0.25, bumpScale: 1.2 });
const cabMat = new THREE.MeshStandardMaterial({ ...dirtMaps(150, 160, 168, 42, 0.2), roughness: 1, metalness: 0.45, bumpScale: 1.0 });

function shadowed(m, cast = true, receive = true) { m.castShadow = cast; m.receiveShadow = receive; return m; }

// ---------- iluminação ----------
const stripGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 1.05, 1.2).multiplyScalar(2.2), toneMapped: true });
const LIGHT_I = 3.4;
const areaLights = [];
const stripPos = [];
for (const x of [-2.7, 0, 2.7]) for (const z of [-1.7, 1.2]) stripPos.push([x, z]);
for (const [x, z] of stripPos) {
  const l = new THREE.RectAreaLight(0xcfe3ff, LIGHT_I, 1.5, 0.14);
  l.position.set(x, ROOM.h - 0.04, z); l.lookAt(x, 0, z);
  scene.add(l); areaLights.push(l);
  const fixture = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 0.14), stripGlow);
  fixture.position.set(x, ROOM.h - 0.03, z); scene.add(fixture);
  const housing = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.03, 0.2), steel);
  housing.position.set(x, ROOM.h - 0.015, z); scene.add(housing);
}
const key = new THREE.DirectionalLight(0xa9c4e6, 0.3);
key.position.set(1.5, 3.0, 2.8); key.target.position.set(-0.5, 0, -2);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.left = -5; key.shadow.camera.right = 5; key.shadow.camera.top = 4; key.shadow.camera.bottom = -4;
key.shadow.camera.near = 0.5; key.shadow.camera.far = 12;
key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 4;
scene.add(key, key.target);
const hemi = new THREE.HemisphereLight(0x9fb8d6, 0x1a222b, 0.05); scene.add(hemi);
const ledLight = new THREE.PointLight(BLUE, 0.0, 1.2, 2); scene.add(ledLight);
const beaconLight = new THREE.PointLight(AMBER, 0.0, 2.2, 2); scene.add(beaconLight);

// ---------- rodapé, tubulações, detalhes de sala ----------
const base1 = new THREE.Mesh(new THREE.BoxGeometry(RW, 0.1, 0.05), steel); base1.position.set(cx, 0.05, ROOM.z0 + 0.025); scene.add(base1);
const base2 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.1, RD), steel); base2.position.set(ROOM.x0 + 0.025, 0.05, cz); scene.add(base2);
const base3 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.1, RD), steel); base3.position.set(ROOM.x1 - 0.025, 0.05, cz); scene.add(base3);

function pipe(from, to, r, mat) {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
  const len = a.distanceTo(b);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 20), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  shadowed(m); scene.add(m); return m;
}
// linhas de refrigerante isoladas no teto: da parede direita até o evaporador
pipe([ROOM.x1 - 0.1, 2.92, ROOM.z0 + 0.12], [0.5, 2.92, ROOM.z0 + 0.12], 0.045, blackFoam);
pipe([ROOM.x1 - 0.1, 2.82, ROOM.z0 + 0.12], [0.5, 2.82, ROOM.z0 + 0.12], 0.022, copper);
for (let i = 0; i < 6; i++) {
  const x = lerp(0.9, 3.9, i / 5);
  const clamp1 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.2, 0.03), steel);
  clamp1.position.set(x, 2.87, ROOM.z0 + 0.06); scene.add(clamp1);
}
// eletrodutos horizontais na parede do fundo, com abraçadeiras e caixas de passagem
for (const cy of [1.9, 0.55]) {
  pipe([ROOM.x0 + 0.3, cy, ROOM.z0 + 0.04], [ROOM.x1 - 0.3, cy, ROOM.z0 + 0.04], 0.015, blackPlastic);
  for (let i = 0; i < 11; i++) {
    const cxp = ROOM.x0 + 0.5 + i * 0.75;
    const clip = shadowed(new THREE.Mesh(new RoundedBoxGeometry(0.035, 0.05, 0.02, 2, 0.004), steel));
    clip.position.set(cxp, cy, ROOM.z0 + 0.03); scene.add(clip);
  }
}
for (const [bx, by] of [[0.95, 1.9], [-2.1, 0.55], [3.0, 1.9]]) {
  const jb = shadowed(new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.14, 0.075, 3, 0.008), cabMat));
  jb.position.set(bx, by, ROOM.z0 + 0.05); scene.add(jb);
  for (const [sx, sy] of [[-0.055, 0.055], [0.055, 0.055], [-0.055, -0.055], [0.055, -0.055]]) {
    const sc = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.008, 10), darkSteel);
    sc.rotation.x = Math.PI / 2; sc.position.set(bx + sx, by + sy, ROOM.z0 + 0.0905); scene.add(sc);
  }
}
// eletroduto vertical no canto esquerdo
pipe([ROOM.x0 + 0.12, 0.1, ROOM.z0 + 0.1], [ROOM.x0 + 0.12, 3.1, ROOM.z0 + 0.1], 0.025, darkSteel);

// ---------- evaporador ----------
const evap = new THREE.Group();
evap.position.set(0.0, 2.58, ROOM.z0 + 0.55);
scene.add(evap);
const body = shadowed(new THREE.Mesh(new RoundedBoxGeometry(2.5, 0.64, 0.95, 5, 0.025), evapMat));
evap.add(body);
// aletas da serpentina (parte de baixo) com geada
const finTex = canvasTexture(1024, 128, (g, w, h) => {
  const rnd = mulberry32(51);
  g.fillStyle = "#4d555d"; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 3) {
    const k = 84 + Math.floor(rnd() * 34);
    g.fillStyle = `rgb(${k},${k + 5},${k + 10})`; g.fillRect(x, 0, 1.5, h);
  }
  // geada: camadas de pontos finos, mais densa nas pontas das aletas
  for (let i = 0; i < 9000; i++) {
    const yy = rnd();
    const a = (0.08 + rnd() * 0.3) * (0.4 + yy);
    g.fillStyle = `rgba(226,238,250,${a})`;
    const s = 0.8 + rnd() * 1.6;
    g.fillRect(rnd() * w, h * (0.15 + yy * 0.85), s, s * (1 + rnd() * 2.5));
  }
});
finTex.wrapS = THREE.RepeatWrapping;
const fins = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.2, 0.88), new THREE.MeshStandardMaterial({ map: finTex, roughness: 0.85, metalness: 0.3 }));
fins.position.set(0, -0.42, 0); shadowed(fins, true, true); evap.add(fins);
const drain = new THREE.Group();
const dp1 = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.22, 14), new THREE.MeshStandardMaterial({ color: 0xe9ecee, roughness: 0.4 }));
dp1.position.set(0.05, -0.62, 0.15); drain.add(dp1);
const dp2 = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.24, 14), new THREE.MeshStandardMaterial({ color: 0xe9ecee, roughness: 0.4 }));
dp2.rotation.z = Math.PI / 2; dp2.position.set(0.17, -0.73, 0.15); drain.add(dp2);
evap.add(drain);
// suportes e hastes até o teto
for (const sx of [-1.05, 1.05]) {
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 10), darkSteel);
  rod.position.set(sx, 0.52, -0.1); evap.add(rod);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.012, 0.16), steel);
  plate.position.set(sx, 0.33, -0.1); evap.add(plate);
}
// ventiladores
const grilleTex = canvasTexture(1024, 1024, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.strokeStyle = "#0c0e11"; g.lineWidth = 7;
  const c = w / 2;
  for (let r = 70; r < 500; r += 54) { g.beginPath(); g.arc(c, c, r, 0, Math.PI * 2); g.stroke(); }
  g.lineWidth = 9;
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; g.beginPath(); g.moveTo(c + Math.cos(a) * 70, c + Math.sin(a) * 70); g.lineTo(c + Math.cos(a) * 506, c + Math.sin(a) * 506); g.stroke(); }
  g.fillStyle = "#14171b"; g.beginPath(); g.arc(c, c, 70, 0, Math.PI * 2); g.fill();
});
const bladeShape = new THREE.Shape();
bladeShape.moveTo(0, 0);
bladeShape.bezierCurveTo(0.06, 0.02, 0.17, 0.05, 0.235, 0.0);
bladeShape.bezierCurveTo(0.24, 0.07, 0.2, 0.15, 0.1, 0.17);
bladeShape.bezierCurveTo(0.05, 0.12, 0.01, 0.06, 0, 0);
const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.006, bevelEnabled: false });
const fans = [];
const fanFrostTex = canvasTexture(512, 512, (g, w, h) => {
  const rnd = mulberry32(61);
  g.clearRect(0, 0, w, h);
  // geada fina: grãos pequenos, mais densos nas bordas e nas hastes
  for (let i = 0; i < 26000; i++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 252;
    const edge = smooth((r - 120) / 130);
    if (rnd() > 0.35 + 0.65 * edge) continue;
    const x = 256 + Math.cos(a) * r, y = 256 + Math.sin(a) * r;
    g.fillStyle = `rgba(226,238,250,${0.06 + rnd() * 0.3 * (0.4 + edge)})`;
    g.beginPath(); g.arc(x, y, 0.5 + rnd() * 1.7, 0, Math.PI * 2); g.fill();
  }
});
const FAN_X = [-0.82, 0, 0.82];
FAN_X.forEach((fx, idx) => {
  const g = new THREE.Group();
  g.position.set(fx, 0.0, 0.48);
  const recess = new THREE.Mesh(new THREE.CircleGeometry(0.29, 40), new THREE.MeshBasicMaterial({ color: 0x050607 }));
  recess.position.z = -0.002; g.add(recess);
  const ring = shadowed(new THREE.Mesh(new THREE.TorusGeometry(0.295, 0.014, 12, 60), darkSteel)); g.add(ring);
  const rotor = new THREE.Group(); rotor.position.z = 0.012;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.05, 24), blackPlastic);
  hub.rotation.x = Math.PI / 2; rotor.add(hub);
  for (let b = 0; b < 5; b++) {
    const blade = new THREE.Mesh(bladeGeo, blackPlastic);
    blade.rotation.set(0.35, 0, 0); // passo da pá
    const holder = new THREE.Group(); holder.rotation.z = (b / 5) * Math.PI * 2; holder.add(blade);
    rotor.add(holder);
  }
  g.add(rotor);
  const grille = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshStandardMaterial({ map: grilleTex, transparent: true, alphaTest: 0.35, roughness: 0.5, metalness: 0.6 }));
  grille.position.z = 0.055; g.add(grille);
  const frost = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshBasicMaterial({ map: fanFrostTex, transparent: true, opacity: 0, depthWrite: false, color: 0xcfe0f2 }));
  frost.position.z = 0.058; g.add(frost);
  evap.add(g);
  fans.push({ rotor, frost, idx });
});

// ---------- palete e caixas ----------
const boxMaps = (() => {
  const n = fbm(256, 256, 71, 6, 4);
  const rnd = mulberry32(72);
  const speck = new Float32Array(256 * 256);
  for (let i = 0; i < speck.length; i++) speck[i] = rnd();
  return makeMaps(256, 256, (x, y, w, h) => {
    const v = n[y * w + x];
    const fiber = 0.9 + 0.1 * Math.sin(y * 1.7 + v * 6);
    let r = 176 * fiber * (0.85 + 0.2 * v), g = 138 * fiber * (0.85 + 0.2 * v), b = 94 * fiber * (0.85 + 0.2 * v);
    const tape = Math.abs(x - 128) < 18 ? 1 : 0;
    if (tape) { r = 196 * (0.9 + 0.1 * v); g = 170 * (0.9 + 0.1 * v); b = 120 * (0.9 + 0.1 * v); }
    // geada: pontos brancos azulados concentrados nas bordas
    const edge = Math.max(smooth((20 - Math.min(x, w - 1 - x)) / 20), smooth((20 - Math.min(y, h - 1 - y)) / 20));
    const frost = speck[y * w + x] > 0.82 - 0.35 * edge ? 1 : 0;
    const k = 0.35 + 0.5 * v;
    if (frost) { r = lerp(r, 226, k); g = lerp(g, 236, k); b = lerp(b, 246, k); }
    return { r, g, b, rough: tape ? 0.35 : 0.8, bump: 0.5 + 0.3 * v };
  });
})();
const boxMat = new THREE.MeshStandardMaterial({ ...boxMaps, roughness: 1, metalness: 0, bumpScale: 1 });
const woodN = fbm(256, 256, 81, 5, 4);
const woodMaps = makeMaps(256, 256, (x, y, w, h) => {
  const v = woodN[y * w + x];
  const grain = 0.8 + 0.2 * Math.sin(x * 0.4 + v * 8);
  return { r: 112 * grain, g: 84 * grain, b: 56 * grain, rough: 0.8, bump: 0.5 + 0.3 * v };
});
const woodMat = new THREE.MeshStandardMaterial({ ...woodMaps, roughness: 1, metalness: 0, bumpScale: 1.5 });

const pallet = new THREE.Group();
pallet.position.set(-2.55, 0, ROOM.z0 + 0.75);
scene.add(pallet);
for (const z of [-0.42, 0, 0.42]) {
  const slat = shadowed(new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.035, 0.1), woodMat)); slat.position.set(0, 0.147, z); pallet.add(slat);
  const slat2 = shadowed(new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.025, 0.1), woodMat)); slat2.position.set(0, 0.0125, z); pallet.add(slat2);
}
for (const x of [-0.55, 0, 0.55]) for (const z of [-0.42, 0, 0.42]) {
  const blk = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), woodMat)); blk.position.set(x, 0.075, z); pallet.add(blk);
}
const boxRnd = mulberry32(91);
for (let layer = 0; layer < 4; layer++) {
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const bw = 0.58, bd = 0.46, bh = 0.3;
    const m = shadowed(new THREE.Mesh(new RoundedBoxGeometry(bw, bh, bd, 2, 0.006), boxMat));
    m.position.set(-0.3 + i * 0.6 + (boxRnd() - 0.5) * 0.015, 0.165 + bh / 2 + layer * (bh + 0.002), -0.24 + j * 0.48 + (boxRnd() - 0.5) * 0.015);
    m.rotation.y = (boxRnd() - 0.5) * 0.04;
    pallet.add(m);
  }
}

// ---------- sensor, cabo, quadro, painel ----------
const WZ = ROOM.z0; // plano da parede
const sensor = new THREE.Group();
sensor.position.set(-1.3, 1.5, WZ + 0.08);
scene.add(sensor);
const probe = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.24, 24), steel)); sensor.add(probe);
const probeTip = new THREE.Mesh(new THREE.SphereGeometry(0.013, 20, 12), steel); probeTip.position.y = 0.12; sensor.add(probeTip);
const probeCollar = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.04, 24), darkSteel)); probeCollar.position.y = -0.1; sensor.add(probeCollar);
const probeBase = shadowed(new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.06, 0.03, 3, 0.006), darkSteel)); probeBase.position.set(0, 0.0, -0.045); sensor.add(probeBase);
for (const y of [-0.06, 0.07]) {
  const clip = shadowed(new THREE.Mesh(new THREE.TorusGeometry(0.019, 0.005, 8, 24), darkSteel));
  clip.position.set(0, y, 0); clip.rotation.x = Math.PI / 2; sensor.add(clip);
  const foot = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, 0.07), darkSteel));
  foot.position.set(0, y, -0.035); sensor.add(foot);
}

// caminho do cabo: sensor -> quadro
const cabinetPos = new THREE.Vector3(2.45, 1.5, WZ + 0.11);
const cablePts = [
  new THREE.Vector3(-1.3, 1.37, WZ + 0.075),
  new THREE.Vector3(-1.3, 1.2, WZ + 0.05),
  new THREE.Vector3(-1.2, 1.06, WZ + 0.05),
  new THREE.Vector3(-0.2, 1.04, WZ + 0.05),
  new THREE.Vector3(1.0, 1.04, WZ + 0.05),
  new THREE.Vector3(2.0, 1.04, WZ + 0.05),
  new THREE.Vector3(2.38, 1.06, WZ + 0.055),
  new THREE.Vector3(2.38, 1.12, WZ + 0.1),
];
const cableCurve = new THREE.CatmullRomCurve3(cablePts, false, "catmullrom", 0.2);
const CABLE_SEG = 260;
const cableGeo = new THREE.TubeGeometry(cableCurve, CABLE_SEG, 0.013, 10, false);
scene.add(shadowed(new THREE.Mesh(cableGeo, blackPlastic)));
// traço de luz fino sobre o cabo (não um cano): curva deslocada para frente
const FRONT = new THREE.Vector3(0, 0, 0.0128);
const cableFront = new THREE.CatmullRomCurve3(cablePts.map((p) => p.clone().add(FRONT)), false, "catmullrom", 0.2);
const glowMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.35, 0.72, 1.0).multiplyScalar(2.4), toneMapped: true });
const glowGeo = new THREE.TubeGeometry(cableFront, CABLE_SEG, 0.0034, 6, false);
const glowTube = new THREE.Mesh(glowGeo, glowMat); scene.add(glowTube);
const glowIndexCount = glowGeo.index.count;
for (let i = 0; i < 7; i++) {
  const p = cableCurve.getPointAt(0.06 + i * 0.145);
  const c = shadowed(new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.026, 0.026, 2, 0.004), steel));
  c.position.set(p.x, p.y, WZ + 0.036); scene.add(c);
}

// quadro de controle
const cabinet = new THREE.Group(); cabinet.position.copy(cabinetPos); scene.add(cabinet);
const cabBody = shadowed(new THREE.Mesh(new RoundedBoxGeometry(0.52, 0.76, 0.2, 4, 0.012), cabMat)); cabinet.add(cabBody);
const door = shadowed(new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.74, 0.012, 3, 0.004), cabMat)); door.position.set(0, 0, 0.103); cabinet.add(door);
for (const y of [-0.28, 0.28]) {
  const hinge = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.08, 12), darkSteel));
  hinge.position.set(-0.262, y, 0.1); cabinet.add(hinge);
  const latch = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.014, 20), blackPlastic));
  latch.rotation.x = Math.PI / 2; latch.position.set(0.2, y, 0.116); cabinet.add(latch);
}
const knob = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.034, 0.03, 28), blackPlastic));
knob.rotation.x = Math.PI / 2; knob.position.set(0, -0.12, 0.12); cabinet.add(knob);
const ledMats = [0, 1].map(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(BLUE).multiplyScalar(3.0) }));
ledMats.forEach((m, i) => {
  const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.006, 20), darkSteel);
  bezel.rotation.x = Math.PI / 2; bezel.position.set(-0.05 + i * 0.1, 0.1, 0.11); cabinet.add(bezel);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.013, 16, 10), m);
  led.position.set(-0.05 + i * 0.1, 0.1, 0.115); cabinet.add(led);
});
for (const x of [-0.14, 0, 0.14]) {
  const gland = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.05, 16), blackPlastic));
  gland.position.set(x, -0.405, 0); cabinet.add(gland);
}
// sinalizador de alerta no topo do quadro
const beaconMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(AMBER).multiplyScalar(0.0) });
const beaconBase = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.03, 20), darkSteel)); beaconBase.position.set(0, 0.395, 0.02); cabinet.add(beaconBase);
const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.036, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), beaconMat);
beacon.position.set(0, 0.41, 0.02); cabinet.add(beacon);
ledLight.position.set(cabinetPos.x, cabinetPos.y + 0.1, cabinetPos.z + 0.45);
beaconLight.position.set(cabinetPos.x, cabinetPos.y + 0.55, cabinetPos.z + 0.35);

// painel (IHM) com gráfico desenhado por código a partir do tempo
const HMI_W = 1024, HMI_H = 640;
const hmiCanvas = document.createElement("canvas"); hmiCanvas.width = HMI_W; hmiCanvas.height = HMI_H;
const hg = hmiCanvas.getContext("2d");
const hmiTex = new THREE.CanvasTexture(hmiCanvas); hmiTex.colorSpace = THREE.SRGBColorSpace; hmiTex.anisotropy = 8;
const hmi = new THREE.Group(); hmi.position.set(3.55, 1.5, WZ + 0.05); scene.add(hmi);
const bezel = shadowed(new THREE.Mesh(new RoundedBoxGeometry(0.98, 0.64, 0.06, 4, 0.016), new THREE.MeshStandardMaterial({ color: 0x15181c, metalness: 0.6, roughness: 0.4 })));
hmi.add(bezel);
const screenMat = new THREE.MeshBasicMaterial({ map: hmiTex, toneMapped: true, color: new THREE.Color(1.15, 1.15, 1.15) });
const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.575), screenMat); screen.position.z = 0.0315; hmi.add(screen);
const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.575), new THREE.MeshPhysicalMaterial({ transparent: true, opacity: 0.08, roughness: 0.05, metalness: 0, clearcoat: 1 }));
glass.position.z = 0.0325; hmi.add(glass);
// cabo curto quadro -> painel
const link = new THREE.CatmullRomCurve3([
  new THREE.Vector3(2.71, 1.5, WZ + 0.1),
  new THREE.Vector3(2.85, 1.5, WZ + 0.06),
  new THREE.Vector3(3.0, 1.32, WZ + 0.05),
  new THREE.Vector3(3.2, 1.2, WZ + 0.05),
  new THREE.Vector3(3.55, 1.17, WZ + 0.04),
]);
const linkGeo = new THREE.TubeGeometry(link, 120, 0.0115, 8, false);
scene.add(shadowed(new THREE.Mesh(linkGeo, blackPlastic)));
const linkFront = new THREE.CatmullRomCurve3(link.points.map((p) => p.clone().add(new THREE.Vector3(0, 0, 0.011))));
const linkGlowGeo = new THREE.TubeGeometry(linkFront, 120, 0.003, 6, false);
const linkGlow = new THREE.Mesh(linkGlowGeo, glowMat); scene.add(linkGlow);
const linkIndexCount = linkGlowGeo.index.count;

// série do gráfico (sem números, só forma)
const SERIES_N = 120;
const seriesRnd = mulberry32(101);
const series = [];
let acc = 0;
for (let i = 0; i < SERIES_N; i++) {
  acc = acc * 0.82 + (seriesRnd() - 0.5) * 0.05;
  series.push(0.52 + 0.025 * Math.sin(i * 0.22) + acc);
}
function mixHex(c0, c1, k) {
  const a = new THREE.Color(c0), b = new THREE.Color(c1);
  return "#" + a.lerp(b, clamp(k)).getHexString();
}
function drawHMI(t) {
  const reveal = smoother((t - (T.panel + 0.4)) / 2.6);
  const a = smooth((t - (T.alert + 0.4)) / 1.8);
  const ak = smooth((a - 0.4) / 0.1); // virada rápida de azul para âmbar, sem passar por roxo
  const g = hg;
  g.clearRect(0, 0, HMI_W, HMI_H);
  g.fillStyle = "#06090d"; g.fillRect(0, 0, HMI_W, HMI_H);
  // faixa superior
  g.fillStyle = "#0e131a"; g.fillRect(0, 0, HMI_W, 64);
  g.fillStyle = mixHex(BLUE, AMBER, ak); g.fillRect(28, 24, 14, 14);
  g.fillStyle = "#1d2631"; g.fillRect(56, 26, 170, 10); g.fillRect(HMI_W - 220, 26, 190, 10);
  // painel do gráfico
  const gx = 28, gy = 88, gw = 640, gh = 340;
  g.fillStyle = "#0b1017"; g.beginPath(); g.roundRect(gx, gy, gw, gh, 12); g.fill();
  g.strokeStyle = "#1a232e"; g.lineWidth = 1;
  for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(gx + 16, gy + (gh * i) / 6); g.lineTo(gx + gw - 16, gy + (gh * i) / 6); g.stroke(); }
  for (let i = 1; i < 10; i++) { g.beginPath(); g.moveTo(gx + (gw * i) / 10, gy + 14); g.lineTo(gx + (gw * i) / 10, gy + gh - 14); g.stroke(); }
  // ponto de ajuste (tracejado)
  g.setLineDash([10, 8]); g.strokeStyle = "rgba(216,220,226,0.35)"; g.lineWidth = 2;
  g.beginPath(); g.moveTo(gx + 16, gy + gh * 0.5); g.lineTo(gx + gw - 16, gy + gh * 0.5); g.stroke(); g.setLineDash([]);
  // curva
  const n = Math.floor(reveal * (SERIES_N - 1));
  const col = mixHex(BLUE, AMBER, ak);
  if (n > 1) {
    g.beginPath();
    for (let i = 0; i <= n; i++) {
      let v = series[i];
      v += a * 0.3 * smooth((i - SERIES_N * 0.76) / (SERIES_N * 0.22));
      const x = gx + 24 + (i / (SERIES_N - 1)) * (gw - 48);
      const y = gy + gh - 20 - v * (gh - 40) * 0.95;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.lineJoin = "round"; g.lineCap = "round";
    g.strokeStyle = col; g.lineWidth = 4; g.shadowColor = col; g.shadowBlur = 14; g.stroke(); g.shadowBlur = 0;
    // área sob a curva
    g.lineTo(gx + 24 + (n / (SERIES_N - 1)) * (gw - 48), gy + gh - 16);
    g.lineTo(gx + 24, gy + gh - 16); g.closePath();
    const grad = g.createLinearGradient(0, gy, 0, gy + gh);
    grad.addColorStop(0, mixHex(BLUE, AMBER, ak) + "47");
    grad.addColorStop(1, "rgba(8,123,255,0)");
    g.fillStyle = grad; g.fill();
  }
  // medidor circular
  const rx = 840, ry = 250, rr = 118;
  g.fillStyle = "#0b1017"; g.beginPath(); g.roundRect(700, 88, 296, 340, 12); g.fill();
  g.lineWidth = 16; g.lineCap = "round";
  g.strokeStyle = "#17202a"; g.beginPath(); g.arc(rx + 8, ry, rr, Math.PI * 0.75, Math.PI * 2.25); g.stroke();
  const frac = lerp(0.58, 0.9, a) * reveal;
  g.strokeStyle = mixHex(BLUE, AMBER, ak); g.shadowColor = g.strokeStyle; g.shadowBlur = 12;
  g.beginPath(); g.arc(rx + 8, ry, rr, Math.PI * 0.75, Math.PI * 0.75 + Math.PI * 1.5 * frac); g.stroke(); g.shadowBlur = 0;
  g.fillStyle = "#1d2631"; g.fillRect(rx - 46, ry - 8, 110, 12); g.fillRect(rx - 26, ry + 18, 70, 8);
  // indicadores de equipamentos
  for (let i = 0; i < 4; i++) {
    const x = 28 + i * 242;
    g.fillStyle = "#0b1017"; g.beginPath(); g.roundRect(x, 452, 226, 150, 12); g.fill();
    const warn = i === 1 && a > 0.5;
    const c = warn ? mixHex(AMBER, AMBER, 1) : mixHex(BLUE, BLUE, 1);
    const pulse = warn ? 0.75 + 0.25 * Math.sin(t * 7) : 1;
    g.globalAlpha = pulse * clamp(reveal * 3 - i * 0.4 + 0.2);
    g.fillStyle = c; g.shadowColor = c; g.shadowBlur = 16;
    g.beginPath(); g.arc(x + 44, 502, 15, 0, Math.PI * 2); g.fill(); g.shadowBlur = 0;
    g.fillStyle = "#1d2631"; g.fillRect(x + 76, 494, 110, 10); g.fillRect(x + 24, 546, 170, 8); g.fillRect(x + 24, 566, 120, 8);
    g.globalAlpha = 1;
  }
  // moldura de alerta
  if (a > 0.05) { g.strokeStyle = `rgba(255,163,26,${0.55 * a * (0.7 + 0.3 * Math.sin(t * 7))})`; g.lineWidth = 6; g.strokeRect(3, 3, HMI_W - 6, HMI_H - 6); }
  hmiTex.needsUpdate = true;
}

// ---------- partículas de gelo/névoa ----------
const DUST_N = 520;
const dustBase = new Float32Array(DUST_N * 3), dustVel = new Float32Array(DUST_N * 3), dustPos = new Float32Array(DUST_N * 3);
{
  const r = mulberry32(111);
  for (let i = 0; i < DUST_N; i++) {
    dustBase[i * 3] = ROOM.x0 + r() * RW; dustBase[i * 3 + 1] = r() * ROOM.h; dustBase[i * 3 + 2] = ROOM.z0 + r() * RD;
    dustVel[i * 3] = (r() - 0.5) * 0.05; dustVel[i * 3 + 1] = -0.012 - r() * 0.03; dustVel[i * 3 + 2] = (r() - 0.5) * 0.05;
  }
}
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
const spriteTex = canvasTexture(64, 64, (g, w) => {
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)"); grad.addColorStop(0.35, "rgba(220,235,255,0.5)"); grad.addColorStop(1, "rgba(220,235,255,0)");
  g.fillStyle = grad; g.fillRect(0, 0, w, w);
});
const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ map: spriteTex, size: 0.035, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xbcd4ee, sizeAttenuation: true }));
scene.add(dust);
function wrap(v, a, b) { const s = b - a; return a + ((((v - a) % s) + s) % s); }
function updateDust(t) {
  for (let i = 0; i < DUST_N; i++) {
    dustPos[i * 3] = wrap(dustBase[i * 3] + dustVel[i * 3] * t + Math.sin(t * 0.3 + i) * 0.03, ROOM.x0, ROOM.x1);
    dustPos[i * 3 + 1] = wrap(dustBase[i * 3 + 1] + dustVel[i * 3 + 1] * t, 0, ROOM.h);
    dustPos[i * 3 + 2] = wrap(dustBase[i * 3 + 2] + dustVel[i * 3 + 2] * t, ROOM.z0, ROOM.z1);
  }
  dustGeo.attributes.position.needsUpdate = true;
}

// pulsos de dados ao longo dos cabos
const PULSES = 9;
const pulseGeo = new THREE.SphereGeometry(0.0125, 14, 10);
const pulseMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.45, 0.8, 1.0).multiplyScalar(2.6), transparent: true });
const pulses = [];
for (let i = 0; i < PULSES; i++) { const m = new THREE.Mesh(pulseGeo, pulseMat.clone()); m.visible = false; scene.add(m); pulses.push(m); }

// ---------- câmera por etapas ----------
// [tempo, posição, alvo]. Pares repetidos criam pausas.
const KEYS = [
  [0.0, [-1.5, 0.75, 3.2], [-0.4, 1.5, -3.0]],
  [3.0, [-1.2, 1.3, 1.2], [-1.2, 1.58, -3.0]],
  [3.5, [-1.15, 1.4, 1.0], [-1.25, 1.55, -3.0]],
  [5.2, [-0.85, 1.5, -1.65], [-1.3, 1.48, -2.9]],
  [7.5, [-0.8, 1.48, -1.7], [-1.3, 1.46, -2.9]],
  [9.5, [0.4, 1.38, -0.2], [0.5, 1.15, -2.9]],
  [11.0, [1.5, 1.5, -0.4], [1.9, 1.5, -2.9]],
  [12.0, [2.2, 1.5, -0.7], [2.6, 1.5, -2.9]],
  [13.6, [3.0, 1.52, -1.3], [3.5, 1.5, -2.9]],
  [16.0, [3.05, 1.52, -1.35], [3.55, 1.5, -2.9]],
  [18.0, [2.4, 1.65, 0.2], [1.8, 1.6, -2.9]],
  [20.0, [0.8, 1.75, 2.4], [0.3, 1.7, -3.0]],
];
const camP = new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k[1])), false, "centripetal");
const camL = new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k[2])), false, "centripetal");
const tmpP = new THREE.Vector3(), tmpL = new THREE.Vector3();
function placeCamera(t) {
  t = clamp(t, 0, DURATION);
  let i = 0;
  while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++;
  const t0 = KEYS[i][0], t1 = KEYS[i + 1][0];
  const u = smoother((t - t0) / (t1 - t0));
  const s = (i + u) / (KEYS.length - 1);
  camP.getPoint(s, tmpP); camL.getPoint(s, tmpL);
  // leve movimento de câmera na mão, determinístico
  tmpP.x += Math.sin(t * 0.83) * 0.006 + Math.sin(t * 1.9) * 0.003;
  tmpP.y += Math.sin(t * 1.07 + 1.3) * 0.005;
  tmpL.x += Math.sin(t * 0.61 + 0.4) * 0.008;
  tmpL.y += Math.sin(t * 0.77 + 2.0) * 0.006;
  camera.position.copy(tmpP);
  camera.lookAt(tmpL);
}

// ---------- pós-processamento ----------
const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.32, 0.42, 1.0);
composer.addPass(bloom);
composer.addPass(new OutputPass());
const gradeShader = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uAlert: { value: 0 } },
  vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uTime; uniform float uAlert; varying vec2 vUv;
    float hash(vec2 p){ p = fract(p*vec2(443.897,441.423)); p += dot(p, p.yx+19.19); return fract((p.x+p.y)*p.x); }
    void main(){
      vec2 uv = vUv;
      vec2 c = uv - 0.5;
      float ca = 0.0012 * dot(c,c) * 4.0;
      vec3 col;
      col.r = texture2D(tDiffuse, uv + c*ca).r;
      col.g = texture2D(tDiffuse, uv).g;
      col.b = texture2D(tDiffuse, uv - c*ca).b;
      float l = dot(col, vec3(0.2126,0.7152,0.0722));
      col = mix(vec3(l), col, 0.88);
      col *= vec3(0.97, 1.0, 1.04);
      float vig = smoothstep(0.95, 0.25, length(c*vec2(1.0,0.9)));
      col *= mix(0.55, 1.0, vig);
      float frame = floor(uTime*24.0);
      float n = hash(uv*vec2(1920.0,1080.0) + frame*1.37) - 0.5;
      col += n * 0.035 * (1.0 - l*0.6);
      gl_FragColor = vec4(col, 1.0);
    }`,
};
const gradePass = new ShaderPass(gradeShader);
composer.addPass(gradePass);

// ---------- estado por tempo ----------
const baseLightColor = new THREE.Color(0xcfe3ff), alertLightColor = new THREE.Color(0xffc48a);
const ledBlue = new THREE.Color(BLUE).multiplyScalar(3.0), ledAmber = new THREE.Color(AMBER).multiplyScalar(3.0);
const F0 = 0.9 * Math.PI * 2, TAU = 1.6; // rad/s e constante de parada
function fanAngle(idx, t) {
  if (idx !== 2) return F0 * t * (idx === 0 ? 1.0 : 0.94);
  const ts = T.alert + 1.2;
  if (t <= ts) return F0 * t;
  return F0 * (ts + TAU * (1 - Math.exp(-(t - ts) / TAU)));
}

function updateScene(t) {
  placeCamera(t);
  updateDust(t);
  fans.forEach((f) => {
    f.rotor.rotation.z = fanAngle(f.idx, t);
    if (f.idx === 2) f.frost.material.opacity = 0.72 * smooth((t - (T.alert + 1.8)) / 2.0);
  });
  // cabo brilhante avança conforme o dado "viaja"
  const pCable = smoother((t - (T.sensor + 1.3)) / 3.6);
  glowGeo.setDrawRange(0, Math.max(0, Math.floor((pCable * glowIndexCount) / 3) * 3));
  const pLink = smoother((t - (T.ctrl + 3.7)) / 1.1);
  linkGlowGeo.setDrawRange(0, Math.max(0, Math.floor((pLink * linkIndexCount) / 3) * 3));
  // pulsos
  pulses.forEach((m, i) => {
    let u = ((t - (T.sensor + 1.3)) * 0.2 + i / PULSES) % 1;
    const active = t > T.sensor + 1.3 && u < pCable;
    let curve = cableCurve, uu = u;
    m.visible = active;
    if (active) {
      const p = cableFront.getPointAt(clamp(uu));
      m.position.set(p.x, p.y, p.z + 0.004);
      m.scale.setScalar(0.7 + 0.5 * Math.sin(u * Math.PI));
      m.material.opacity = Math.sin(clamp(u / Math.max(pCable, 0.001)) * Math.PI) * 0.95;
    }
  });
  // LEDs do quadro
  const blink = (k) => 0.55 + 0.45 * Math.sin(t * k);
  const aAlert = smooth((t - (T.alert + 0.4)) / 0.6);
  ledMats[0].color.copy(ledBlue).multiplyScalar(0.7 + 0.3 * blink(2.6));
  ledMats[1].color.copy(ledBlue).lerp(ledAmber, aAlert).multiplyScalar(0.6 + 0.4 * blink(aAlert > 0.5 ? 7 : 4.1));
  ledLight.intensity = 0.05 + 0.025 * blink(3.1);
  ledLight.color.setHex(BLUE).lerp(new THREE.Color(AMBER), aAlert);
  // sinalizador
  const bea = smooth((t - (T.alert + 0.6)) / 0.5);
  const pulse = 0.55 + 0.45 * Math.sin((t - T.alert) * 7.0);
  beaconMat.color.copy(ledAmber).multiplyScalar(bea * (0.28 + 0.5 * pulse));
  beaconLight.intensity = 0.7 * bea * pulse;
  // luz do ambiente esfria menos e esquenta um pouco no alerta
  const wa = smooth((t - (T.alert + 0.8)) / 1.6) * 0.2;
  areaLights.forEach((l) => { l.color.copy(baseLightColor).lerp(alertLightColor, wa); l.intensity = LIGHT_I * (1 - 0.3 * wa * 3); });
  drawHMI(t);
  gradePass.uniforms.uTime.value = t;
}

function renderAt(t) {
  updateScene(t);
  composer.render();
}

// ---------- ligação com o HyperFrames ----------
window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["gtech-scene"] = (async () => {
  updateScene(0);
  await renderer.compileAsync(scene, camera);
  composer.render();
  const px = new Uint8Array(4);
  renderer.getContext().readPixels(0, 0, 1, 1, renderer.getContext().RGBA, renderer.getContext().UNSIGNED_BYTE, px);
})();
window.addEventListener("hf-seek", (e) => renderAt(e.detail.time));
window.__gtechRenderAt = renderAt; // facilita testes no navegador
renderAt(0);
