// Christmas NOW - tree page. No 3D engine: the approved tree is a single
// pre-rendered image, and the ornaments are DOM elements placed on it with the
// same slot geometry the database owns. Everything below is plain JS.
'use strict';

const SUPABASE_URL = 'https://myttczwkjpooulukhipx.supabase.co';
const SUPABASE_KEY = 'sb_publishable_WzB0NGwplR34pMQf5DwCFQ_gv9fIjiM';
const HEADERS = { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + SUPABASE_KEY };
const SLUG = new URLSearchParams(location.search).get('tree') || 'qa-tree-2';
const EMBED = new URLSearchParams(location.search).get('embed') === '1';

const CATALOG = [
  ['orn_candy_cane', 'عصاية سكر'], ['orn_bauble', 'كرة'], ['orn_star', 'نجمة'],
  ['orn_snowman', 'رجل تلج'], ['orn_bell', 'جرس'], ['orn_heart', 'قلب'],
  ['orn_gift_box', 'علبة هدية'], ['orn_reindeer', 'رنة'],
];
const SHAPE_AR = Object.fromEntries(CATALOG);
const SHAPE_IMG = {
  orn_candy_cane: 'cane', orn_bauble: 'bauble', orn_star: 'star', orn_snowman: 'snowman',
  orn_bell: 'bell', orn_heart: 'heart', orn_gift_box: 'gift', orn_reindeer: 'reindeer',
};

// ---------------------------------------------------------------- numerals
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const arNum = (v) => String(v).replace(/[0-9]/g, (d) => AR_DIGITS[+d]);
const MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function arDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d)) return '';
  let h = d.getHours();
  const tail = h < 12 ? 'صباحاً' : 'مساءً';
  h = h % 12 || 12;
  return arNum(d.getDate() + ' ' + MONTHS[d.getMonth()] + ' · ' + h + ':' + String(d.getMinutes()).padStart(2, '0') + ' ' + tail);
}

// ------------------------------------------------------------- projection
// The slots live in the database. These are the same numbers, and the same
// camera the approved render used, so an ornament lands where it did before.
const SLOTS = [[1,1.185,0.879,0.0],[2,1.185,0.879,1.0472],[3,1.185,0.879,2.0944],[4,1.185,0.879,3.1416],[5,1.185,0.879,4.1888],[6,1.185,0.879,5.236],[7,1.738,0.723,0.5236],[8,1.738,0.723,1.5708],[9,1.738,0.723,2.618],[10,1.738,0.723,3.6652],[11,1.738,0.723,4.7124],[12,1.738,0.723,5.7596],[13,2.291,0.56,1.0472],[14,2.291,0.56,2.0944],[15,2.291,0.56,3.1416],[16,2.291,0.56,4.1888],[17,2.291,0.56,5.236],[18,2.291,0.56,6.2832],[19,2.844,0.39,1.5708],[20,2.844,0.39,2.618],[21,2.844,0.39,3.6652],[22,2.844,0.39,4.7124],[23,2.844,0.39,5.7596],[24,2.844,0.39,6.8068]];
const TSCALE = 4.30 / 3.95;
const REF_W = 430, REF_H = 932, FOV = 32 * Math.PI / 180;
const CROP_TOP = 149 / 932, CROP_H = 671 / 932;

const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const cross = (a, b) => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
const norm = (a) => { const l = Math.hypot(a.x, a.y, a.z) || 1; return { x: a.x / l, y: a.y / l, z: a.z / l }; };

function camera() {
  const aspect = REF_W / REF_H;
  const zByWidth = 2.35 / (Math.tan(16 * Math.PI / 180) * aspect);
  const zByHeight = 3.25 / Math.tan(16 * Math.PI / 180);
  return { pos: { x: 0, y: 2.05, z: Math.max(zByWidth, zByHeight) }, target: { x: 0, y: 1.95, z: 0 }, aspect };
}

function slotToScene(slot) {
  const [, y, radius, angle] = slot;
  const rad = radius + 0.26;
  return { x: Math.sin(angle) * rad * TSCALE, y: y * TSCALE, z: Math.cos(angle) * rad * TSCALE };
}

function project(world) {
  const cam = camera();
  const f = norm(sub(cam.target, cam.pos));
  const right = norm(cross(f, { x: 0, y: 1, z: 0 }));
  const up = cross(right, f);
  const d = sub(world, cam.pos);
  const zc = dot(d, f), xc = dot(d, right), yc = dot(d, up);
  const t = Math.tan(FOV / 2);
  const sx = (xc / zc) / (t * cam.aspect);
  const sy = (yc / zc) / t;
  const u = (sx + 1) / 2;                 // 0..1 across the reference viewport
  const v = (1 - sy) / 2;                 // 0..1 down the reference viewport
  return { u, v: (v * REF_H / 932 - CROP_TOP) / CROP_H };
}

// ------------------------------------------------------------------- data
let treeRow = null;
let decorations = [];

async function getJSON(url) {
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) throw new Error('http_' + res.status);
  return res.json();
}

const TOPPER_IMG = {
  star: 'star', bell: 'bell', candy_cane: 'candy_cane', reindeer: 'reindeer',
  santa: 'santa', santa_head: 'santa_head', sleigh: 'sleigh', angel: 'angel',
};

/// Puts the owner's chosen topper on the apex. A missing key or a broken file
/// leaves the tree without a topper instead of breaking the scene.
function applyTopper(topperKey) {
  const img = document.getElementById('topper-img');
  if (!img) return;
  const file = TOPPER_IMG[topperKey];
  if (!file) { img.classList.remove('on'); img.removeAttribute('src'); return; }
  img.onerror = () => img.classList.remove('on');
  img.onload = () => img.classList.add('on');
  img.src = './topper/' + file + '.png';
  img.alt = '';
}

async function loadTree() {
  const rows = await getJSON(SUPABASE_URL + '/rest/v1/christmas_trees?slug=eq.' + encodeURIComponent(SLUG) + '&select=id,slug,title,topper');
  treeRow = rows[0];
  if (!treeRow) { document.getElementById('title').textContent = 'الشجرة مش موجودة'; return; }
  document.getElementById('title').textContent = treeRow.title || 'شجرة';
  applyTopper(treeRow.topper);
  await loadDecorations();
}

async function loadDecorations() {
  const rows = await getJSON(
    SUPABASE_URL + '/rest/v1/tree_decorations?tree_id=eq.' + treeRow.id +
    '&select=id,slot,catalog_key,tree_greetings(sender_name,message,owner_reply,created_at)&order=slot'
  );
  decorations = rows;
  render();
  document.getElementById('count').textContent = rows.length ? arNum(rows.length) + ' تزيينة' : 'لسه مفيش تزيينات';
}

function render() {
  const layer = document.getElementById('orn-layer');
  layer.textContent = '';
  for (const deco of decorations) {
    const slot = SLOTS.find((s) => s[0] === deco.slot);
    if (!slot) continue;
    // Ornaments on the far side of the tree are hidden behind it, exactly as
    // they are in the rendered scene. They still count in the total.
    if (Math.cos(slot[3]) < 0) continue;
    const pos = project(slotToScene(slot));
    if (pos.v < -0.05 || pos.v > 1.05) continue;
    const img = document.createElement('img');
    img.className = 'orn';
    img.src = './orn/' + (SHAPE_IMG[deco.catalog_key] || 'cane') + '.webp';
    img.alt = SHAPE_AR[deco.catalog_key] || '';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.style.left = (pos.u * 100).toFixed(2) + '%';
    img.style.top = (pos.v * 100).toFixed(2) + '%';
    // ornaments further round the tree read slightly smaller
    const depth = 0.82 + 0.28 * (Math.cos(slot[3]) * 0.5 + 0.5);
    img.style.width = (12 * depth).toFixed(1) + '%';
    img.addEventListener('click', () => openSheet(deco));
    layer.appendChild(img);
  }
}

// ------------------------------------------------------------------- sheet
function greetingOf(deco) {
  const g = deco.tree_greetings;
  return Array.isArray(g) ? (g[0] || {}) : (g || {});
}

function openSheet(deco) {
  const g = greetingOf(deco);
  document.getElementById('sheet-name').textContent = g.sender_name || '';
  document.getElementById('sheet-msg').textContent = g.message || '';
  document.getElementById('sheet-meta').textContent = [SHAPE_AR[deco.catalog_key] || '', arDate(g.created_at)].filter(Boolean).join(' · ');
  document.getElementById('sheet-img').src = './orn/' + (SHAPE_IMG[deco.catalog_key] || 'cane') + '.webp';
  const reply = document.getElementById('sheet-reply');
  if (g.owner_reply) {
    reply.style.display = '';
    reply.innerHTML = '';
    const label = document.createElement('b');
    label.textContent = 'رد صاحب الشجرة';
    const body = document.createElement('span');
    body.textContent = g.owner_reply;
    reply.append(label, body);
  } else {
    reply.style.display = 'none';
  }
  const replyBtn = document.getElementById('sheet-reply-btn');
  const embedded = EMBED || (window.parent && window.parent !== window);
  replyBtn.style.display = embedded ? '' : 'none';
  replyBtn.onclick = () => notifyParent({
    type: 'cn2:reply',
    decorationId: deco.id || null,
    slot: deco.slot || null,
    sender: g.sender_name || '',
    message: g.message || '',
  });
  document.getElementById('sheet').classList.add('open');
}

// ------------------------------------------------------- embed -> app channel
function notifyParent(payload) {
  try {
    if (window.Cn2Channel && window.Cn2Channel.postMessage) window.Cn2Channel.postMessage(JSON.stringify(payload));
  } catch (e) {}
  try {
    if (window.parent && window.parent !== window) window.parent.postMessage(payload, '*');
  } catch (e) {}
}

// --------------------------------------------------------------------- add
let picked = 'orn_candy_cane';

function buildChips() {
  const chips = document.getElementById('chips');
  for (const [key, label] of CATALOG) {
    const el = document.createElement('button');
    el.className = 'chip' + (key === picked ? ' sel' : '');
    const icon = document.createElement('img');
    icon.src = './orn/' + SHAPE_IMG[key] + '.webp';
    icon.alt = '';
    icon.loading = 'lazy';
    const text = document.createElement('span');
    text.textContent = label;
    el.append(icon, text);
    el.onclick = () => {
      picked = key;
      [...chips.children].forEach((c) => c.classList.remove('sel'));
      el.classList.add('sel');
    };
    chips.appendChild(el);
  }
}

async function addOrnament(catalogKey, name, message) {
  const slotRes = await fetch(SUPABASE_URL + '/rest/v1/rpc/first_free_slot', {
    method: 'POST', headers: { ...HEADERS, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_slug: SLUG }),
  });
  if (!slotRes.ok) throw new Error('slot');
  const slot = await slotRes.json();
  if (!slot) throw new Error('tree_full');
  let visitor = localStorage.getItem('visitor');
  if (!visitor) { visitor = Math.random().toString(36).slice(2); localStorage.setItem('visitor', visitor); }
  const res = await fetch(SUPABASE_URL + '/rest/v1/rpc/add_decoration', {
    method: 'POST', headers: { ...HEADERS, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      p_slug: SLUG, p_catalog_key: catalogKey, p_slot: slot,
      p_sender_name: name, p_message: message, p_visitor_key: 'web-' + visitor,
    }),
  });
  if (!res.ok) {
    let code = 'unknown';
    try { code = JSON.parse(await res.text()).message || code; } catch (e) {}
    throw new Error(code);
  }
  await loadDecorations();
  notifyParent({ type: 'cn2:updated', slug: SLUG, action: 'added' });
}

// -------------------------------------------------------------------- boot
function snow() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const scene = document.getElementById('scene');
  for (let i = 0; i < 12; i++) {
    const flake = document.createElement('span');
    flake.className = 'flake';
    flake.style.left = (Math.random() * 100).toFixed(1) + '%';
    flake.style.animationDuration = (7 + Math.random() * 7).toFixed(1) + 's';
    flake.style.animationDelay = (-Math.random() * 10).toFixed(1) + 's';
    flake.style.opacity = (0.35 + Math.random() * 0.5).toFixed(2);
    scene.appendChild(flake);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (EMBED) {
    document.querySelector('header').style.display = 'none';
    document.getElementById('share').style.display = 'none';
  }
  buildChips();
  snow();

  document.getElementById('share').onclick = async () => {
    const btn = document.getElementById('share');
    const link = location.origin + location.pathname + '?tree=' + SLUG;
    try { await navigator.clipboard.writeText(link); btn.textContent = '✓'; }
    catch (e) { btn.textContent = '…'; }
    setTimeout(() => { btn.textContent = '⇪'; }, 1600);
  };
  document.getElementById('add-btn').onclick = () => document.getElementById('form').classList.add('open');
  document.querySelectorAll('[data-close]').forEach((b) => {
    b.onclick = () => document.getElementById(b.dataset.close).classList.remove('open');
  });
  document.getElementById('sheet').addEventListener('click', (e) => {
    if (e.target.id === 'sheet') e.currentTarget.classList.remove('open');
  });
  document.getElementById('send').onclick = async () => {
    const name = document.getElementById('name').value.trim();
    const message = document.getElementById('message').value.trim();
    const err = document.getElementById('err');
    err.textContent = '';
    if (!name) { err.textContent = 'اكتب اسمك'; return; }
    if (!message) { err.textContent = 'اكتب رسالتك'; return; }
    const btn = document.getElementById('send');
    btn.disabled = true;
    try {
      await addOrnament(picked, name, message);
      document.getElementById('form').classList.remove('open');
      document.getElementById('message').value = '';
    } catch (e) {
      const code = String(e.message || e);
      err.textContent = code.includes('full') ? 'الشجرة اتملت، جرب شجرة تانية'
        : code.includes('rate') ? 'علّقت كتير في وقت قصير، استنى شوية'
        : 'مش قادر أعلقها دلوقتي، جرب تاني';
    } finally { btn.disabled = false; }
  };

  loadTree().catch(() => { document.getElementById('count').textContent = 'مش قادر أوصل للسيرفر'; });
});
