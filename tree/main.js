
import * as THREE from './three.module.js';

let W = window.innerWidth, H = window.innerHeight;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, W / H, 0.1, 200);
function frameCamera() {
  const aspect = W / H;
  // keep the whole tree, gifts included, inside a portrait phone frame
  const needHalfWidth = 2.35;
  const zByWidth = needHalfWidth / (Math.tan(16 * Math.PI / 180) * aspect);
  const zByHeight = 3.25 / Math.tan(16 * Math.PI / 180);
  const z = Math.max(zByWidth, zByHeight);
  camera.position.set(0, 2.05, z);
  camera.lookAt(0, 1.95, 0);
}
frameCamera();

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.setSize(W, H, true);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.2;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
window.addEventListener('resize', () => { W = window.innerWidth; H = window.innerHeight; camera.aspect = W / H; frameCamera(); camera.updateProjectionMatrix(); renderer.setSize(W, H, true); });

let seed = 20261225;
const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const rng = (a, b) => a + (b - a) * rnd();

const key = new THREE.DirectionalLight(0xdfefff, 2.0);
key.position.set(-6, 10, 8); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.near = 1; key.shadow.camera.far = 46;
key.shadow.camera.left = -12; key.shadow.camera.right = 12;
key.shadow.camera.top = 12; key.shadow.camera.bottom = -8;
key.shadow.bias = -0.0009; key.shadow.radius = 7;
scene.add(key);
scene.add(new THREE.HemisphereLight(0x9cc0e2, 0x1a2f22, 0.62));
const rimL = new THREE.PointLight(0xffc978, 30, 30, 2); rimL.position.set(4.0, 3.4, -5.0); scene.add(rimL);
const fillL = new THREE.PointLight(0xbfd8f2, 12, 24, 2); fillL.position.set(-4.4, 2.0, 5.0); scene.add(fillL);

const needleGeo = new THREE.ConeGeometry(1, 1, 4, 1);
needleGeo.translate(0, 0.5, 0);
const foliageMat = new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0.0 });
const bulbGeo = new THREE.SphereGeometry(1, 8, 6);
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0), col = new THREE.Color();

function makeTree(p) {
  const g = new THREE.Group();
  const tierH = p.h / p.tiers;
  const env = (y) => {
    const k = Math.min(p.tiers - 1, Math.max(0, Math.floor((y + tierH * 0.14) / tierH)));
    const frac = Math.min(1, Math.max(0, (y + tierH * 0.14 - k * tierH) / tierH));
    // each tier is a skirt: widest at its own bottom, narrowing upward, then the
    // next tier steps back out - that is what makes the classic layered read
    const baseR = p.r * Math.pow(Math.max(0.04, 1 - k / p.tiers), p.taper);
    return Math.max(0.04, baseR * (1 - p.layerTaper * frac));
  };
  const mats = [], cols = [];
  for (let j = 0; j < p.whorls; j++) {
    const tj = j / (p.whorls - 1);
    const y = 0.30 + tj * (p.h - 0.33);
    const R = env(y) * rng(1 - p.asym, 1 + p.asym);
    const nBranch = Math.max(6, Math.round(6 + p.dens * (R / p.r)));
    const tilt = 0.06 + 0.16 * (R / p.r);
    const Rb = R * rng(1 - p.asym * 0.8, 1 + p.asym * 0.8);
    const L = Rb * 0.98;
    for (let i = 0; i < nBranch; i++) {
      const a = j * 1.1 + i * (Math.PI * 2 / nBranch) + rng(-0.22, 0.22);
      const ca = Math.cos(a), sa = Math.sin(a);
      const dir = new THREE.Vector3(ca * Math.cos(tilt), -Math.sin(tilt), sa * Math.cos(tilt)).normalize();
      const start = new THREE.Vector3(ca * Rb * 0.10, y, sa * Rb * 0.10);
      const steps = Math.max(3, Math.round(L / p.step));
      for (let k = 0; k <= steps; k++) {
        const t = k / steps;
        const pt = start.clone().addScaledVector(dir, L * t);
        pt.x += rng(-0.015, 0.015); pt.y += rng(-0.02, 0.02); pt.z += rng(-0.015, 0.015);
        const outward = new THREE.Vector3(ca, 0, sa);
        const base = outward.clone().add(new THREE.Vector3(0, 0.52, 0)).normalize();
        const nN = t > 0.85 ? 3 : 2;
        for (let n = 0; n < nN; n++) {
          const d = base.clone().addScaledVector(outward, rng(-0.18, 0.30))
            .add(new THREE.Vector3(rng(-0.28, 0.28), rng(-0.12, 0.34), rng(-0.28, 0.28))).normalize();
          q.setFromUnitVectors(UP, d);
          const len = rng(0.042, 0.080) * (0.9 + 0.25 * t);
          const wid = len * rng(0.15, 0.22);
          sc.set(wid, len, wid);
          m4.compose(pt, q, sc);
          mats.push(m4.clone());
          col.setHSL(0.330 + rng(-0.015, 0.030), 0.34 + rng(0, 0.22), 0.095 + rng(0, 0.075) + 0.075 * tj + 0.045 * t);
          cols.push(col.clone());
        }
      }
    }
  }
  const im = new THREE.InstancedMesh(needleGeo, foliageMat, mats.length);
  for (let i = 0; i < mats.length; i++) { im.setMatrixAt(i, mats[i]); im.setColorAt(i, cols[i]); }
  im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true;
  im.castShadow = true; im.receiveShadow = true; g.add(im);

  const corePts = [];
  for (let i = 0; i <= 20; i++) {
    const y = -0.04 + (i / 20) * p.h;
    corePts.push(new THREE.Vector2(Math.max(0.02, env(y) * 0.70), y));
  }
  const core = new THREE.Mesh(new THREE.LatheGeometry(corePts, 26),
    new THREE.MeshStandardMaterial({ color: 0x1d4a34, roughness: 0.98 }));
  core.castShadow = true; core.receiveShadow = true; g.add(core);

  const socketMat = new THREE.MeshStandardMaterial({ color: 0xc9a227, roughness: 0.3, metalness: 0.8 });
  const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.065, 14), socketMat);
  socket.position.y = p.h + 0.01; g.add(socket);

  for (let i = 0; i < 10; i++) {
    const t = (i + 0.5) / 10;
    const y = 0.12 + t * (p.h - 0.5);
    const a = t * Math.PI * 2.3;
    const r = env(y) * 0.45;
    const L = new THREE.PointLight(0xffb877, 2.4, 2.2, 2);
    L.position.set(Math.cos(a) * r, y, Math.sin(a) * r); g.add(L);
  }

  const cableMat = new THREE.MeshStandardMaterial({ color: 0x16351f, roughness: 0.8, transparent: true, opacity: 0.5 });
  const pts = [];
  for (let i = 0; i <= 200; i++) {
    const t = i / 200;
    const y = 0.10 + t * (p.h - 0.35);
    const a = t * 6.5 * Math.PI * 2;
    const r = env(y) * 0.80;
    pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
  }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 700, 0.0045, 5, false), cableMat));

  const STR = p.strands, yLo = 0.14, yHi = p.h - 0.42;
  for (let st = 0; st < STR; st++) {
    const y0 = yLo + ((st + 0.5) / STR) * (yHi - yLo) + rng(-0.02, 0.02);
    const a0 = st * 2.39996;
    const span = rng(0.28, 0.52), drop = rng(0.05, 0.14);
    const n = 9 + Math.floor(rnd() * 4);
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      const a = a0 + span * u;
      const y = Math.max(0.08, Math.min(p.h - 0.25, y0 - drop * u + Math.sin(u * Math.PI) * -0.02));
      const rr = env(y) * rng(0.62, 0.90);
      const warmth = rnd();
      const warm = warmth > 0.82 ? 0xffc884 : (warmth > 0.36 ? 0xffab5e : 0xff9440);
      const power = warmth > 0.82 ? 1.20 : (warmth > 0.36 ? 0.98 : 0.78);
      const m = new THREE.MeshStandardMaterial({ color: 0xffc98d, emissive: warm, emissiveIntensity: power, roughness: 0.5 });
      const b = new THREE.Mesh(bulbGeo, m);
      b.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr);
      b.scale.setScalar(rng(0.0125, 0.0190));
      g.add(b);
    }
  }
  return g;
}

const classic = { name:'classic', h:3.95, r:1.34, taper:0.92, tiers:7.0, layerTaper:0.44, asym:0.05, whorls:64, dens:34, step:0.032, strands:240 };
const tree = makeTree(classic);
tree.scale.setScalar(4.30 / classic.h);
scene.add(tree);

function gift(w, h, d, x, z, paper, ribbon, rot) {
  const g = new THREE.Group();
  const pMat = new THREE.MeshPhysicalMaterial({ color: paper, roughness: 0.52, metalness: 0.0, clearcoat: 0.5, clearcoatRoughness: 0.45 });
  const rMat = new THREE.MeshPhysicalMaterial({ color: ribbon, roughness: 0.34, metalness: 0.35, clearcoat: 0.6 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), pMat); body.position.y = h / 2; g.add(body);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, h * 0.18, d + 0.03), pMat); lid.position.y = h - h * 0.09; g.add(lid);
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.13, h + 0.004, d + 0.012), rMat); r1.position.y = h / 2; g.add(r1);
  const r2 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.012, h + 0.004, d * 0.13), rMat); r2.position.y = h / 2; g.add(r2);
  const l1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, h * 0.19, d * 0.13), rMat); l1.position.y = h - h * 0.09; g.add(l1);
  const l2 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.13, h * 0.19, d + 0.04), rMat); l2.position.y = h - h * 0.09; g.add(l2);
  for (const s2 of [-1, 1]) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(w * 0.19, w * 0.05, 10, 22), rMat);
    loop.position.set(s2 * w * 0.16, h + w * 0.05, 0);
    loop.rotation.set(Math.PI / 2, 0, s2 * 0.85); loop.scale.set(1, 1, 0.45); g.add(loop);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(w * 0.085, 14, 10), rMat);
  knot.position.y = h + w * 0.03; g.add(knot);
  g.position.set(x, 0, z); g.rotation.y = rot;
  g.traverse(o => { o.castShadow = true; o.receiveShadow = true; });
  scene.add(g);
}
const GS = 0.82;
gift(0.60*GS, 0.50*GS, 0.54*GS, -0.98, 1.30, 0x8C2A22, 0xE2C27A, 0.24);
gift(0.42*GS, 0.35*GS, 0.40*GS, -0.36, 1.55, 0x1F4A38, 0xE2C27A, -0.14);
gift(0.50*GS, 0.31*GS, 0.37*GS, 0.34, 1.50, 0xE8E0CE, 0xB03A2E, 0.34);
gift(0.32*GS, 0.24*GS, 0.30*GS, 0.95, 1.26, 0x2C6350, 0xE2C27A, -0.3);
gift(0.27*GS, 0.42*GS, 0.27*GS, 0.00, 1.10, 0xB03A2E, 0xF2E9D6, 0.1);

// snow drift at the foot of the tree: a soft mound that fades to nothing at its rim
const GROUND_R = 2.75;
const groundGeo = new THREE.CircleGeometry(GROUND_R, 96);
{
  const pos = groundGeo.attributes.position;
  const col = new Float32Array(pos.count * 4);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    const r = Math.hypot(x, y);
    const f = Math.min(1, Math.max(0, 1 - r / GROUND_R));
    const drift = 0.105 * Math.pow(f, 1.5) + 0.030 * Math.sin(x * 2.1 + 0.6) * Math.cos(y * 2.4) * f + 0.018 * Math.sin(x * 6.1) * Math.sin(y * 5.3) * f;
    pos.setZ(i, Math.max(0, drift));
    let a = (1 - r / GROUND_R);
    a = Math.min(1, Math.max(0, (a - 0.06) / 0.52)); a = a * a * (3 - 2 * a);
    col[i*4] = 0.93; col[i*4+1] = 0.96; col[i*4+2] = 1.0; col[i*4+3] = a;
  }
  groundGeo.computeVertexNormals();
  groundGeo.setAttribute('color', new THREE.BufferAttribute(col, 4));
}
const groundMat = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, transparent: true, roughness: 0.9, metalness: 0.0 });
const snowGround = new THREE.Mesh(groundGeo, groundMat);
snowGround.rotation.x = -Math.PI / 2; snowGround.receiveShadow = true; scene.add(snowGround);

const catcher = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.ShadowMaterial({ opacity: 0.16 }));
catcher.rotation.x = -Math.PI / 2; catcher.position.y = 0.14; catcher.receiveShadow = true; scene.add(catcher);


import { ORNAMENTS } from './shapes.js';

const SUPABASE_URL = 'https://myttczwkjpooulukhipx.supabase.co';
const SUPABASE_KEY = 'sb_publishable_WzB0NGwplR34pMQf5DwCFQ_gv9fIjiM';
const SLUG = new URLSearchParams(location.search).get('tree') || 'qa-tree';
const TSCALE = 4.30 / classic.h;

const HEADERS = {
  apikey: SUPABASE_KEY,
  Authorization: 'Bearer ' + SUPABASE_KEY,
  'Content-Type': 'application/json',
};

// ------------------------------------------------------------------ crystals
function crystalTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(226,240,255,0.75)');
  grad.addColorStop(1, 'rgba(180,214,255,0)');
  g.fillStyle = grad;
  g.beginPath();
  g.arc(32, 32, 30, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.85)';
  g.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    g.beginPath();
    g.moveTo(32, 32);
    g.lineTo(32 + Math.cos(a) * 26, 32 + Math.sin(a) * 26);
    g.stroke();
  }
  return new THREE.CanvasTexture(c);
}

const SNOW = 520;
const snowPos = new Float32Array(SNOW * 3);
const snowSpeed = new Float32Array(SNOW);
const snowPhase = new Float32Array(SNOW);
for (let i = 0; i < SNOW; i++) {
  snowPos[i * 3] = (Math.random() - 0.5) * 26;
  snowPos[i * 3 + 1] = Math.random() * 16;
  snowPos[i * 3 + 2] = (Math.random() - 0.5) * 14 + 2;
  snowSpeed[i] = 0.16 + Math.random() * 0.22;
  snowPhase[i] = Math.random() * Math.PI * 2;
}
const snowGeo = new THREE.BufferGeometry();
snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
const snow = new THREE.Points(
  snowGeo,
  new THREE.PointsMaterial({
    size: 0.13,
    map: crystalTexture(),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    opacity: 0.95,
    sizeAttenuation: true,
  })
);
scene.add(snow);

// ---------------------------------------------------------------- ornaments
const ornLayer = new THREE.Group();
scene.add(ornLayer);
const pickable = [];
const KEY_MAP = {
  orn_bauble: 'bauble',
  orn_star: 'star',
  orn_candy_cane: 'candyCane',
  orn_reindeer: 'reindeer',
  orn_snowman: 'snowman',
  orn_gift_box: 'giftBox',
  orn_bell: 'bell',
  orn_heart: 'heart',
};
const CATALOG = [
  ['orn_candy_cane', 'عصاية سكر'],
  ['orn_bauble', 'كرة'],
  ['orn_star', 'نجمة'],
  ['orn_snowman', 'رجل تلج'],
  ['orn_bell', 'جرس'],
  ['orn_heart', 'قلب'],
  ['orn_gift_box', 'علبة هدية'],
  ['orn_reindeer', 'رنة'],
];

let treeRow = null;

function hangOrnament(deco) {
  const key = KEY_MAP[deco.catalog_key];
  if (!key) return;
  const orn = ORNAMENTS[key]();
  orn.scale.setScalar(0.36);
  orn.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(orn);
  const rad = Math.hypot(deco.pos_x || 0, deco.pos_z || 0) + 0.26;
  const ang = Math.atan2(deco.pos_x || 0, deco.pos_z || 0);
  orn.position.set(
    Math.sin(ang) * rad * TSCALE - (bb.min.x + bb.max.x) / 2,
    (deco.pos_y || 0) * TSCALE - bb.max.y,
    Math.cos(ang) * rad * TSCALE - (bb.min.z + bb.max.z) / 2
  );
  orn.traverse((o) => {
    o.castShadow = true;
    o.userData.deco = deco;
  });
  orn.userData.deco = deco;
  ornLayer.add(orn);
  pickable.push(orn);

  // generous invisible tap target so a finger can find a ~10px ornament
  const c = bb.getCenter(new THREE.Vector3()).add(orn.position);
  const size = bb.getSize(new THREE.Vector3());
  const hitR = Math.max(0.28, size.length() * 0.95);
  const hit = new THREE.Mesh(
    new THREE.SphereGeometry(hitR, 8, 6),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  hit.position.copy(c);
  hit.userData.deco = deco;
  hit.userData.isHitSphere = true;
  ornLayer.add(hit);
  pickable.push(hit);

  const thread = new THREE.Mesh(
    new THREE.CylinderGeometry(0.006, 0.006, 0.26, 6),
    new THREE.MeshStandardMaterial({ color: 0xc9a227, roughness: 0.3, metalness: 0.9 })
  );
  thread.position.set(
    Math.sin(ang) * rad * TSCALE,
    (deco.pos_y || 0) * TSCALE + 0.13,
    Math.cos(ang) * rad * TSCALE
  );
  ornLayer.add(thread);
}

async function loadTree() {
  const treeRes = await fetch(
    SUPABASE_URL + '/rest/v1/christmas_trees?slug=eq.' + encodeURIComponent(SLUG) + '&select=id,slug,title,topper',
    { headers: HEADERS }
  );
  const rows = await treeRes.json();
  treeRow = rows[0];
  if (!treeRow) {
    document.getElementById('title').textContent = 'الشجرة مش موجودة';
    return;
  }
  document.getElementById('title').textContent = treeRow.title || 'شجرة';
  await loadDecorations();
}

async function loadDecorations() {
  const res = await fetch(
    SUPABASE_URL +
      '/rest/v1/tree_decorations?tree_id=eq.' +
      treeRow.id +
      '&select=id,slot,catalog_key,pos_x,pos_y,pos_z,tree_greetings(id,sender_name,message,owner_reply,created_at)&order=slot',
    { headers: HEADERS }
  );
  const rows = await res.json();
  for (const o of pickable) ornLayer.remove(o);
  pickable.length = 0;
  while (ornLayer.children.length) ornLayer.remove(ornLayer.children[0]);
  for (const row of rows) {
    const g = Array.isArray(row.tree_greetings) ? row.tree_greetings[0] : row.tree_greetings;
    hangOrnament({ ...row, greeting: g });
  }
  document.getElementById('count').textContent = rows.length ? arNum(rows.length) + ' تزيينة' : 'لسه مفيش تزيينات';
}

// -------------------------------------------------------------------- tap
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

const SHAPE_AR = {
  orn_candy_cane: 'عصاية سكر', orn_bauble: 'كرة', orn_star: 'نجمة', orn_snowman: 'رجل تلج',
  orn_bell: 'جرس', orn_heart: 'قلب', orn_gift_box: 'علبة هدية', orn_reindeer: 'رنة',
};
const SHAPE_IMG = {
  orn_candy_cane: 'cane', orn_bauble: 'bauble', orn_star: 'star', orn_snowman: 'snowman',
  orn_bell: 'bell', orn_heart: 'heart', orn_gift_box: 'gift', orn_reindeer: 'reindeer',
};

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const arNum = (v) => String(v).replace(/[0-9]/g, (d) => AR_DIGITS[+d]);
function arDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d)) return '';
  const months = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  let h = d.getHours();
  const m = d.getMinutes();
  const tail = h < 12 ? 'صباحاً' : 'مساءً';
  h = h % 12 || 12;
  return arNum(d.getDate() + ' ' + months[d.getMonth()] + ' · ' + h + ':' + String(m).padStart(2, '0') + ' ' + tail);
}

function openSheet(deco) {
  const g = deco.greeting || {};
  document.getElementById('sheet-name').textContent = g.sender_name || '';
  document.getElementById('sheet-msg').textContent = g.message || '';
  const shape = SHAPE_AR[deco.catalog_key] || '';
  const when = arDate(g.created_at);
  document.getElementById('sheet-meta').textContent = [shape, when].filter(Boolean).join(' · ');
  document.getElementById('sheet-img').src = './orn/' + (SHAPE_IMG[deco.catalog_key] || 'cane') + '.png';
  const reply = document.getElementById('sheet-reply');
  if (g.owner_reply) {
    reply.textContent = g.owner_reply;
    reply.style.display = 'block';
  } else {
    reply.style.display = 'none';
  }
  const replyBtn = document.getElementById('sheet-reply-btn');
  if (replyBtn) {
    const embedded = window.parent && window.parent !== window;
    replyBtn.style.display = embedded ? '' : 'none';
    replyBtn.onclick = () => {
      const g = deco.greeting || {};
      notifyParent({
        type: 'cn2:reply',
        decorationId: deco.id || null,
        slot: deco.slot || null,
        sender: g.sender_name || '',
        message: g.message || '',
      });
    };
  }
  document.getElementById('sheet').classList.add('open');
}

function nearestOrnament(px, py, rect) {
  const v = new THREE.Vector3();
  let best = null;
  let bestD = 46; // px: a finger-sized target around a ~10px ornament
  for (const o of pickable) {
    if (!o.userData.deco || o.userData.isHitSphere) continue;
    o.getWorldPosition(v);
    v.project(camera);
    const sx = (v.x * 0.5 + 0.5) * rect.width;
    const sy = (-v.y * 0.5 + 0.5) * rect.height;
    const d = Math.hypot(sx - px, sy - py);
    if (d < bestD) { bestD = d; best = o; }
  }
  return best;
}

renderer.domElement.addEventListener('pointerdown', (event) => {
  pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(pickable, true);
  if (hits.length) {
    let obj = hits[0].object;
    while (obj && !obj.userData.deco) obj = obj.parent;
    if (obj && obj.userData.deco) { openSheet(obj.userData.deco); return; }
  }
  const rect = renderer.domElement.getBoundingClientRect();
  const near = nearestOrnament(event.clientX - rect.left, event.clientY - rect.top, rect);
  if (near) openSheet(near.userData.deco);
});

// ------------------------------------------------------- embed -> app channel
// When the scene runs inside the app, tell it when the tree changed so the
// native header never goes stale.
function notifyParent(payload) {
  try {
    if (window.Cn2Channel && window.Cn2Channel.postMessage) {
      window.Cn2Channel.postMessage(JSON.stringify(payload));
    }
  } catch (e) {}
  try {
    if (window.parent && window.parent !== window) window.parent.postMessage(payload, '*');
  } catch (e) {}
}

// --------------------------------------------------------------------- add
async function firstFreeSlot() {
  const res = await fetch(SUPABASE_URL + '/rest/v1/rpc/first_free_slot', {
    method: 'POST',
    headers: HEADERS,
    body: JSON.stringify({ p_slug: SLUG }),
  });
  return await res.json();
}

async function addOrnament(catalogKey, name, message) {
  const slot = await firstFreeSlot();
  if (!slot) throw new Error('tree_full');
  const res = await fetch(SUPABASE_URL + '/rest/v1/rpc/add_decoration', {
    method: 'POST',
    headers: HEADERS,
    body: JSON.stringify({
      p_slug: SLUG,
      p_catalog_key: catalogKey,
      p_slot: slot,
      p_sender_name: name,
      p_message: message,
      p_visitor_key: 'web-' + (localStorage.getItem('visitor') || (() => {
        const v = Math.random().toString(36).slice(2);
        localStorage.setItem('visitor', v);
        return v;
      })()),
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    let code = 'unknown';
    try {
      code = JSON.parse(text).message || code;
    } catch (e) {}
    throw new Error(code);
  }
  await loadDecorations();
  notifyParent({ type: 'cn2:updated', slug: SLUG, action: 'added' });
}

// ------------------------------------------------------------------- loop
const clock = new THREE.Clock();
function animate() {
  const dt = Math.min(0.05, clock.getDelta());
  const t = clock.elapsedTime;
  const pos = snowGeo.attributes.position.array;
  for (let i = 0; i < SNOW; i++) {
    pos[i * 3 + 1] -= snowSpeed[i] * dt;
    pos[i * 3] += Math.sin(t * 0.6 + snowPhase[i]) * 0.06 * dt;
    if (pos[i * 3 + 1] < 0) {
      pos[i * 3 + 1] = 15 + Math.random() * 2;
      pos[i * 3] = (Math.random() - 0.5) * 26;
    }
  }
  snowGeo.attributes.position.needsUpdate = true;
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

document.getElementById('share').addEventListener('click', async () => {
  const btn = document.getElementById('share');
  try {
    await navigator.clipboard.writeText(location.href);
    btn.textContent = '\u2713';
  } catch (e) {
    btn.textContent = '\u22ef';
  }
  setTimeout(() => { btn.textContent = '\u21ea'; }, 1600);
});

window.__app = { loadTree, addOrnament, CATALOG, isReady: () => !!treeRow };
loadTree().catch((e) => {
  document.getElementById('count').textContent = 'مش قادر أوصل للسيرفر';
  console.error(e);
});
animate();
