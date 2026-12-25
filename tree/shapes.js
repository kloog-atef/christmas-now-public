import * as THREE from './three.module.js';

/* One visual family for all sixteen shapes: matte ceramic + brushed brass.
   Palette: pine, ivory, cranberry, brass. Rounded silhouettes, few details. */
export const PAL = {
  brass: 0xC9A227, brassLight: 0xE6CE86, ivory: 0xF6EFE2, snow: 0xFCF8F0,
  cran: 0xB03A2E, cranDeep: 0x8C2A22, pine: 0x1F4A38, pineLit: 0x2C6350,
  cocoa: 0x8B5E3C, cocoaDeep: 0x5F3C25, coal: 0x22272B, skin: 0xEFC49C,
  rose: 0xC1666B, blue: 0x4C7FA6, carrot: 0xDD7A2E,
};
const P = (color, rough, metal, extra = {}) => new THREE.MeshPhysicalMaterial({
  color, roughness: rough, metalness: metal, clearcoat: 0.35, clearcoatRoughness: 0.55, envMapIntensity: 1.0, ...extra });
export const MAT = {
  brass: P(PAL.brass, 0.26, 0.85),
  brassLight: P(PAL.brassLight, 0.22, 0.9),
  ivory: P(PAL.ivory, 0.52, 0.0),
  snow: P(PAL.snow, 0.62, 0.0),
  cran: P(PAL.cran, 0.44, 0.0),
  cranDeep: P(PAL.cranDeep, 0.48, 0.0),
  pine: P(PAL.pine, 0.52, 0.0),
  pineLit: P(PAL.pineLit, 0.48, 0.0),
  cocoa: P(PAL.cocoa, 0.58, 0.0),
  cocoaDeep: P(PAL.cocoaDeep, 0.6, 0.0),
  coal: P(PAL.coal, 0.55, 0.0),
  skin: P(PAL.skin, 0.6, 0.0),
  rose: P(PAL.rose, 0.46, 0.0),
  blue: P(PAL.blue, 0.44, 0.0),
  carrot: P(PAL.carrot, 0.5, 0.0),
  white: P(0xFFFFFF, 0.5, 0.0),
};

const add = (g, m) => { m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
const sph = (r, mat, seg = 28) => new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(12, Math.round(seg * 0.7))), mat);
const cyl = (rt, rb, h, mat, seg = 20) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
const cap = (r, len, mat, seg = 20) => new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, seg), mat);

function hanger(g, y, mat = MAT.brassLight) {
  const t = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 10, 24), mat);
  t.position.y = y; t.rotation.x = Math.PI / 2; add(g, t);
  const s = cyl(0.014, 0.014, 0.055, mat, 10); s.position.y = y - 0.035; add(g, s);
}

/* ------------------------------- ORNAMENTS ------------------------------- */
export function bauble() {
  const g = new THREE.Group();
  const b = sph(0.30, MAT.cran, 40); b.scale.set(1, 1.05, 1); add(g, b);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.022, 10, 28), MAT.brassLight);
  collar.rotation.x = Math.PI / 2; collar.position.y = 0.285; add(g, collar);
  const capm = cyl(0.075, 0.10, 0.075, MAT.brassLight, 16); capm.position.y = 0.315; add(g, capm);
  hanger(g, 0.395);
  return g;
}

export function starOrn() {
  const g = new THREE.Group();
  const sh = new THREE.Shape();
  const R = 0.36, r = 0.165, N = 5;
  for (let i = 0; i < N * 2; i++) {
    const rr = i % 2 === 0 ? R : r;
    const a = (i / (N * 2)) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
    i === 0 ? sh.moveTo(x, y) : sh.lineTo(x, y);
  }
  sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.09, bevelEnabled: true, bevelSize: 0.075, bevelThickness: 0.075, bevelSegments: 6, curveSegments: 4 });
  geo.center();
  const starMat = P(0xE8C46A, 0.30, 0.75, { emissive: 0x6b4a12, emissiveIntensity: 0.55 });
  add(g, new THREE.Mesh(geo, starMat));
  hanger(g, 0.42);
  return g;
}

export function candyCane() {
  const g = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.44, 0), new THREE.Vector3(0, -0.10, 0),
    new THREE.Vector3(0, 0.20, 0), new THREE.Vector3(0.02, 0.34, 0),
    new THREE.Vector3(0.16, 0.40, 0), new THREE.Vector3(0.29, 0.33, 0),
    new THREE.Vector3(0.30, 0.20, 0),
  ]);
  const geo = new THREE.TubeGeometry(curve, 160, 0.085, 18, false);
  // candy stripes by vertex colour: helical bands of ivory on cranberry
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  const cols = new Float32Array(pos.count * 3);
  const cRed = new THREE.Color(PAL.cran), cWhite = new THREE.Color(PAL.ivory);
  for (let i = 0; i < pos.count; i++) {
    const u = uv.getX(i), v = uv.getY(i);
    const band = Math.sin((u * 9.5 + v * 1.0) * Math.PI * 2);
    const c = band > 0.15 ? cWhite : cRed;
    cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  const mat = P(0xffffff, 0.42, 0.0, { vertexColors: true });
  add(g, new THREE.Mesh(geo, mat));
  hanger(g, 0.44);
  return g;
}

export function reindeerOrn() {
  const g = new THREE.Group();
  const body = sph(0.21, MAT.cocoa); body.scale.set(1.05, 0.92, 0.88); body.position.y = -0.06; add(g, body);
  const neck = cyl(0.10, 0.12, 0.14, MAT.cocoa); neck.position.set(0, 0.12, 0.05); neck.rotation.x = 0.3; add(g, neck);
  const head = sph(0.135, MAT.cocoa); head.position.set(0, 0.20, 0.09); add(g, head);
  const snout = sph(0.085, MAT.cocoaDeep); snout.scale.set(1, 0.82, 1.05); snout.position.set(0, 0.16, 0.20); add(g, snout);
  const nose = sph(0.035, MAT.cran); nose.position.set(0, 0.17, 0.27); add(g, nose);
  for (const s of [-1, 1]) {
    const eye = sph(0.019, MAT.coal, 10); eye.position.set(s * 0.06, 0.235, 0.20); add(g, eye);
    const ear = sph(0.04, MAT.cocoaDeep, 12); ear.scale.set(0.6, 1, 0.4); ear.position.set(s * 0.12, 0.27, 0.06); add(g, ear);
    const beam = cyl(0.021, 0.026, 0.24, MAT.brassLight, 8);
    beam.position.set(s * 0.075, 0.40, 0.06); beam.rotation.z = s * 0.46; add(g, beam);
    for (let k = 0; k < 2; k++) {
      const tine = cyl(0.016, 0.020, 0.15, MAT.brassLight, 8);
      tine.position.set(s * (0.13 + k * 0.06), 0.46 + k * 0.06, 0.06);
      tine.rotation.z = s * (1.05 - k * 0.35); add(g, tine);
    }
    const leg = cyl(0.028, 0.024, 0.17, MAT.cocoaDeep, 10);
    leg.position.set(s * 0.11, -0.24, 0.03); add(g, leg);
    const hoof = sph(0.03, MAT.coal, 10); hoof.position.set(s * 0.11, -0.325, 0.03); add(g, hoof);
  }
  hanger(g, 0.47);
  return g;
}

export function snowman() {
  const g = new THREE.Group();
  add(g, sph(0.21, MAT.snow, 32)).position.y = -0.22;
  add(g, sph(0.16, MAT.snow, 30)).position.y = 0.03;
  add(g, sph(0.118, MAT.snow, 26)).position.y = 0.225;
  const carrot = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.14, 12), MAT.carrot);
  carrot.position.set(0, 0.215, 0.15); carrot.rotation.x = Math.PI / 2; add(g, carrot);
  for (const s of [-1, 1]) {
    const e = sph(0.017, MAT.coal, 10); e.position.set(s * 0.047, 0.25, 0.105); add(g, e);
    const arm = cyl(0.012, 0.012, 0.20, MAT.cocoaDeep, 6);
    arm.position.set(s * 0.24, 0.06, 0); arm.rotation.z = s * 1.15; add(g, arm);
    const twig = cyl(0.009, 0.009, 0.08, MAT.cocoaDeep, 6);
    twig.position.set(s * 0.31, 0.12, 0); twig.rotation.z = s * 0.5; add(g, twig);
  }
  const brim = cyl(0.115, 0.115, 0.02, MAT.coal, 24); brim.position.y = 0.335; add(g, brim);
  const top = cyl(0.078, 0.082, 0.14, MAT.coal, 24); top.position.y = 0.41; add(g, top);
  const hatBand = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.014, 8, 24), MAT.cran);
  hatBand.rotation.x = Math.PI / 2; hatBand.position.y = 0.352; add(g, hatBand);
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.108, 0.028, 10, 28), MAT.cran);
  scarf.rotation.x = Math.PI / 2; scarf.position.y = 0.178; add(g, scarf);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.035), MAT.cran);
  tail.position.set(0.088, 0.108, 0.072); tail.rotation.z = 0.25; add(g, tail);
  for (let i = 0; i < 3; i++) { const b = sph(0.015, MAT.coal, 10); b.position.set(0, -0.02 - i * 0.08, 0.15); add(g, b); }
  hanger(g, 0.50);
  return g;
}

export function giftBox() {
  const g = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.40, 0.42), MAT.pine); box.position.y = -0.10; add(g, box);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.09, 0.46), MAT.pineLit); lid.position.y = 0.145; add(g, lid);
  const rib1 = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.44, 0.45), MAT.brassLight); rib1.position.y = -0.10; add(g, rib1);
  const rib2 = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.44, 0.075), MAT.brassLight); rib2.position.y = -0.10; add(g, rib2);
  for (const s of [-1, 1]) {
    const l = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.026, 10, 20), MAT.brassLight);
    l.position.set(s * 0.062, 0.215, 0); l.rotation.set(Math.PI / 2, 0, s * 0.85); l.scale.set(1, 1, 0.45); add(g, l);
  }
  const knot = sph(0.036, MAT.brassLight, 14); knot.position.y = 0.205; add(g, knot);
  hanger(g, 0.44);
  return g;
}

export function bellOrn() {
  const g = new THREE.Group();
  const pts = [];
  const N = 18;
  for (let i = 0; i <= N; i++) {
    const t = i / N;                       // 0 bottom -> 1 top
    const y = -0.32 + t * 0.60;
    const r = 0.315 * Math.pow(1 - t, 0.5) * (1 + 0.10 * Math.pow(1 - t, 6)) + 0.028;
    pts.push(new THREE.Vector2(r, y));
  }
  const geo = new THREE.LatheGeometry(pts, 40);
  geo.computeVertexNormals();
  add(g, new THREE.Mesh(geo, MAT.brass));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.322, 0.026, 10, 44), MAT.brassLight);
  rim.rotation.x = Math.PI / 2; rim.position.y = -0.315; add(g, rim);
  const clap = sph(0.065, MAT.brassLight, 16); clap.position.y = -0.335; add(g, clap);
  const crown = cyl(0.035, 0.05, 0.05, MAT.brassLight, 14); crown.position.y = 0.30; add(g, crown);
  hanger(g, 0.355);
  return g;
}

export function heart() {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(0, -0.36);
  s.bezierCurveTo(0.40, -0.04, 0.32, 0.34, 0.0, 0.22);
  s.bezierCurveTo(-0.32, 0.34, -0.40, -0.04, 0, -0.36);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.15, bevelEnabled: true, bevelSize: 0.055, bevelThickness: 0.055, bevelSegments: 4, curveSegments: 16 });
  geo.center();
  add(g, new THREE.Mesh(geo, MAT.rose));
  hanger(g, 0.37);
  return g;
}

/* -------------------------------- TOPPERS -------------------------------- */
export function topperStar() { return starOrn(); }
export function topperCane() { return candyCane(); }
export function topperReindeer() { return reindeerOrn(); }
export function topperBell() { return bellOrn(); }

export function santa() {
  const g = new THREE.Group();
  const coat = cyl(0.20, 0.30, 0.46, MAT.cran, 28); coat.position.y = -0.16; add(g, coat);
  const hem = new THREE.Mesh(new THREE.TorusGeometry(0.295, 0.032, 10, 34), MAT.snow);
  hem.rotation.x = Math.PI / 2; hem.position.y = -0.385; add(g, hem);
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.034, 10, 30), MAT.coal);
  belt.rotation.x = Math.PI / 2; belt.position.y = -0.22; add(g, belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, 0.035), MAT.brassLight);
  buckle.position.set(0, -0.22, 0.245); add(g, buckle);
  for (const s of [-1, 1]) {
    const arm = cap(0.055, 0.20, MAT.cran, 14);
    arm.position.set(s * 0.27, -0.10, 0.02); arm.rotation.z = s * 0.42; add(g, arm);
    const mitt = sph(0.062, MAT.snow, 14); mitt.position.set(s * 0.34, -0.26, 0.04); add(g, mitt);
  }
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.045, 10, 26), MAT.snow);
  collar.rotation.x = Math.PI / 2; collar.position.y = 0.09; add(g, collar);
  const head = sph(0.155, MAT.skin, 30); head.position.y = 0.20; add(g, head);
  const beard = sph(0.16, MAT.snow, 28); beard.position.set(0, 0.15, 0.035); beard.scale.set(1.0, 1.0, 0.9); add(g, beard);
  const mous = sph(0.05, MAT.snow, 12); mous.position.set(0, 0.185, 0.16); add(g, mous);
  const nose = sph(0.035, MAT.skin, 12); nose.position.set(0, 0.225, 0.175); add(g, nose);
  for (const s of [-1, 1]) { const e = sph(0.017, MAT.coal, 10); e.position.set(s * 0.055, 0.255, 0.14); add(g, e); }
  const brim = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.042, 10, 28), MAT.snow);
  brim.rotation.x = Math.PI / 2; brim.position.y = 0.325; add(g, brim);
  const hat = cyl(0.055, 0.155, 0.24, MAT.cran, 24); hat.position.set(0.02, 0.45, 0); hat.rotation.z = -0.16; add(g, hat);
  const pom = sph(0.055, MAT.snow, 14); pom.position.set(0.09, 0.565, 0); add(g, pom);
  return g;
}

export function santaHead() {
  const g = new THREE.Group();
  const head = sph(0.22, MAT.skin, 32); add(g, head);
  const beard = sph(0.225, MAT.snow, 30); beard.position.set(0, -0.06, 0.03); beard.scale.set(1.02, 0.98, 0.92); add(g, beard);
  const mous = sph(0.075, MAT.snow, 14); mous.position.set(0, 0.0, 0.20); mous.scale.set(1.3, 0.7, 0.7); add(g, mous);
  const nose = sph(0.045, MAT.skin, 14); nose.position.set(0, 0.06, 0.225); add(g, nose);
  for (const s of [-1, 1]) {
    const e = sph(0.022, MAT.coal, 10); e.position.set(s * 0.075, 0.10, 0.20); add(g, e);
    const brow = sph(0.03, MAT.snow, 10); brow.scale.set(1.4, 0.5, 0.5); brow.position.set(s * 0.075, 0.155, 0.20); add(g, brow);
  }
  const brim = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.055, 10, 30), MAT.snow);
  brim.rotation.x = Math.PI / 2; brim.position.y = 0.175; add(g, brim);
  const hat = cyl(0.07, 0.205, 0.30, MAT.cran, 26); hat.position.set(0.015, 0.33, 0); hat.rotation.z = -0.14; add(g, hat);
  const pom = sph(0.065, MAT.snow, 14); pom.position.set(0.105, 0.475, 0); add(g, pom);
  return g;
}

export function sleigh() {
  const g = new THREE.Group();
  const W = 0.30;
  // body shell: side profile extruded across z
  const s = new THREE.Shape();
  s.moveTo(-0.38, -0.10);
  s.lineTo(0.34, -0.10);
  s.bezierCurveTo(0.44, -0.10, 0.44, 0.02, 0.36, 0.06);
  s.lineTo(0.02, 0.10);
  s.bezierCurveTo(-0.16, 0.12, -0.30, 0.20, -0.32, 0.34);
  s.lineTo(-0.42, 0.34);
  s.bezierCurveTo(-0.44, 0.10, -0.42, -0.02, -0.38, -0.10);
  s.closePath();
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: W, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 16 }), MAT.cran);
  body.position.z = -W / 2; add(g, body);
  // brass rail along the top edge
  const railCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.40, 0.34, W / 2 + 0.01), new THREE.Vector3(-0.30, 0.20, W / 2 + 0.01),
    new THREE.Vector3(0.00, 0.11, W / 2 + 0.01), new THREE.Vector3(0.34, 0.07, W / 2 + 0.01),
  ]);
  for (const z of [-W / 2 - 0.01, W / 2 + 0.01]) {
    const rc = railCurve.clone();
    rc.points = rc.points.map(p => new THREE.Vector3(p.x, p.y, z));
    add(g, new THREE.Mesh(new THREE.TubeGeometry(rc, 40, 0.018, 8, false), MAT.brassLight));
  }
  // runners + uprights
  for (const z of [-W / 2 - 0.03, W / 2 + 0.03]) {
    const run = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.34, -0.20, z), new THREE.Vector3(0.06, -0.24, z),
      new THREE.Vector3(-0.24, -0.24, z), new THREE.Vector3(-0.40, -0.12, z),
      new THREE.Vector3(-0.34, -0.02, z),
    ]);
    add(g, new THREE.Mesh(new THREE.TubeGeometry(run, 48, 0.019, 8, false), MAT.brassLight));
    for (const x of [-0.22, 0.10]) {
      const up = cyl(0.014, 0.014, 0.14, MAT.brassLight, 8);
      up.position.set(x, -0.17, z); add(g, up);
    }
  }
  // a small gift in the sleigh
  const gb = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.16, 0.18), MAT.pine);
  gb.position.set(-0.02, 0.10, 0); add(g, gb);
  const rb = new THREE.Mesh(new THREE.BoxGeometry(0.215, 0.17, 0.035), MAT.brassLight);
  rb.position.set(-0.02, 0.10, 0); add(g, rb);
  return g;
}

export function angel() {
  const g = new THREE.Group();
  const gown = cyl(0.13, 0.30, 0.52, MAT.ivory, 28); gown.position.y = -0.16; add(g, gown);
  const hem = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.026, 10, 34), MAT.brassLight);
  hem.rotation.x = Math.PI / 2; hem.position.y = -0.40; add(g, hem);
  const sash = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.024, 8, 30), MAT.brassLight);
  sash.rotation.x = Math.PI / 2; sash.position.y = -0.14; add(g, sash);
  for (const s of [-1, 1]) {
    const arm = cap(0.042, 0.20, MAT.ivory, 12);
    arm.position.set(s * 0.19, -0.10, 0.02); arm.rotation.z = s * 0.30; add(g, arm);
    const hand = sph(0.045, MAT.skin, 12); hand.position.set(s * 0.23, -0.24, 0.03); add(g, hand);
  }
  const neck = cyl(0.05, 0.06, 0.05, MAT.skin, 12); neck.position.y = 0.115; add(g, neck);
  const head = sph(0.115, MAT.skin, 28); head.position.y = 0.19; add(g, head);
  const hair = sph(0.118, MAT.cocoa, 26); hair.position.set(0, 0.20, -0.03); hair.scale.set(1.02, 0.95, 0.95); add(g, hair);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.013, 10, 28), MAT.brassLight);
  halo.rotation.x = Math.PI / 2; halo.position.y = 0.36; add(g, halo);
  // wings: three rounded feathers each
  for (const s of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const w = new THREE.Shape();
      const len = 0.32 - k * 0.05, hgt = 0.105 - k * 0.014;
      w.moveTo(0, 0);
      w.bezierCurveTo(len * 0.4, hgt, len * 0.8, hgt * 0.7, len, 0);
      w.bezierCurveTo(len * 0.8, -hgt * 0.7, len * 0.4, -hgt, 0, 0);
      const feather = new THREE.Mesh(new THREE.ExtrudeGeometry(w, { depth: 0.028, bevelEnabled: true, bevelSize: 0.010, bevelThickness: 0.010, bevelSegments: 2, curveSegments: 12 }), MAT.snow);
      feather.position.set(s * 0.07, 0.05 - k * 0.075, 0.0);
      feather.rotation.set(0, s * -0.30, s * (0.05 + k * 0.18));
      if (s < 0) feather.scale.x = -1;
      add(g, feather);
    }
  }
  return g;
}

export const ORNAMENTS = { bauble, star: starOrn, candyCane, reindeer: reindeerOrn, snowman, giftBox, bell: bellOrn, heart };
export const TOPPERS = { star: topperStar, santa, santaHead, candyCane: topperCane, reindeer: topperReindeer, sleigh, bell: topperBell, angel };
