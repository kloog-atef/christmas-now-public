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

// ------------------------------------------------------------------- slots
// Slots are measured off the tree image itself: u across, v down, h the
// ornament height, all as fractions of the scene. They were computed from the
// silhouette of img/tree-bare.webp, so every slot lands on foliage with a
// margin, the rows narrow towards the apex, and none sits outside the tree.
// The order matters as much as the positions: the slots are sorted so each new
// ornament lands as far as possible from the ones already there, which keeps the
// tree balanced at 1, 3, 6, 12 and 24 ornaments instead of walking down one side.
const SLOTS = [[1,0.4860,0.4200,0.0540],[2,0.6439,0.6200,0.0600],[3,0.4988,0.2200,0.0480],[4,0.3422,0.6200,0.0600],[5,0.4669,0.5400,0.0576],[6,0.5528,0.3400,0.0516],[7,0.6225,0.5400,0.0576],[8,0.6104,0.4600,0.0552],[9,0.4510,0.3000,0.0504],[10,0.3673,0.5000,0.0564],[11,0.5433,0.6200,0.0600],[12,0.4427,0.6200,0.0600],[13,0.3910,0.4200,0.0540],[14,0.5314,0.2600,0.0492],[15,0.5811,0.4200,0.0540],[16,0.4678,0.4600,0.0552],[17,0.5421,0.3000,0.0504],[18,0.4565,0.5000,0.0564],[19,0.4519,0.3400,0.0516],[20,0.3891,0.5400,0.0576],[21,0.5447,0.5400,0.0576],[22,0.5391,0.4600,0.0552],[23,0.3966,0.4600,0.0552],[24,0.4686,0.2600,0.0492]];

// --------------------------------------------------------------- placement
// Ornaments are not dropped on the slot with their number: each one takes the
// free slot that is furthest from everything already hanging, and if even that
// is closer than an ornament's width it shrinks a little instead of colliding.
const IMG_W = 430, IMG_H = 671, SPACING = 1.3;

function placeOrnaments(slots, count) {
  const used = new Set();
  const placed = [];
  const out = [];
  for (let i = 0; i < count; i++) {
    let best = null, bestScore = -Infinity;
    for (const s of slots) {
      if (used.has(s[0])) continue;
      const half = (s[3] * IMG_H) / 2;
      let score = 1e9;
      for (const p of placed) {
        const dx = (s[1] - p.u) * IMG_W;
        const dy = (s[2] - p.v) * IMG_H;
        const d = Math.hypot(dx, dy) - (half + p.half) * SPACING;
        if (d < score) score = d;
      }
      if (placed.length === 0) score = 1e9 - Math.abs(s[2] - 0.42) * 10 - Math.abs(s[1] - 0.5) * 10;
      if (score > bestScore) { bestScore = score; best = s; }
    }
    if (!best) break;
    used.add(best[0]);
    let half = (best[3] * IMG_H) / 2;
    let h = best[3];
    if (placed.length > 0 && bestScore < 0) {
      // Every free slot is closer than an ornament's width: keep the widest one
      // and bring this ornament down to the room that is actually there.
      const nearest = placed.reduce((acc, p) => {
        const d = Math.hypot((best[1] - p.u) * IMG_W, (best[2] - p.v) * IMG_H);
        return d - p.half < acc.d - acc.half ? { d: d, half: p.half } : acc;
      }, { d: 1e9, half: 0 });
      const room = nearest.d / SPACING - nearest.half;
      h = Math.max(0.026, Math.min(h, (room * 2) / IMG_H));
      half = (h * IMG_H) / 2;
    }
    placed.push({ u: best[1], v: best[2], half: half });
    out.push({ index: best[0], u: best[1], v: best[2], h: h });
  }
  return out;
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
  const ordered = [...decorations].sort((a, b) => (a.slot || 0) - (b.slot || 0));
  const spots = placeOrnaments(SLOTS, ordered.length);
  for (let i = 0; i < ordered.length; i++) {
    const deco = ordered[i];
    const spot = spots[i];
    if (!spot) break;
    const u = spot.u, v = spot.v, h = spot.h;
    const img = document.createElement('img');
    img.className = 'orn';
    img.src = './orn/' + (SHAPE_IMG[deco.catalog_key] || 'cane') + '.webp';
    img.alt = SHAPE_AR[deco.catalog_key] || '';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.style.left = (u * 100).toFixed(2) + '%';
    img.style.top = (v * 100).toFixed(2) + '%';
    // Each slot carries its own size: smaller near the apex, fuller lower down.
    img.style.height = (h * 100).toFixed(2) + '%';
    img.style.width = 'auto';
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
