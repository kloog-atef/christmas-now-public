// Christmas NOW - tree page. No 3D engine: the approved tree is a single
// pre-rendered image, and the ornaments are DOM elements placed on it with the
// same slot geometry the database owns. Everything below is plain JS.
'use strict';

const SUPABASE_URL = 'https://myttczwkjpooulukhipx.supabase.co';
const SUPABASE_KEY = 'sb_publishable_WzB0NGwplR34pMQf5DwCFQ_gv9fIjiM';
const HEADERS = { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + SUPABASE_KEY };

// The app hands the page the signed-in user's access token, so the database
// sees the real viewer: the tree's owner can read every greeting on his tree,
// everyone else only the ones he published.
let VIEWER_TOKEN = '';
function headers() {
  return VIEWER_TOKEN
    ? { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + VIEWER_TOKEN }
    : HEADERS;
}
let VIEWER_SUB = '';
function subOf(token) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = JSON.parse(decodeURIComponent(escape(atob(payload))));
    return json.sub || '';
  } catch (e) { return ''; }
}
window.cn2SetToken = (token) => {
  VIEWER_TOKEN = typeof token === 'string' ? token : '';
  VIEWER_SUB = VIEWER_TOKEN ? subOf(VIEWER_TOKEN) : '';
  loadTree().catch(() => {});
};
const SLUG = new URLSearchParams(location.search).get('tree') || 'qa-tree-2';
const EMBED = new URLSearchParams(location.search).get('embed') === '1';

// ------------------------------------------------------------ content packs
// Nothing new appears on the tree until the owner accepts it. A content version
// carries the changelog he reads and the assets it turns on; the page renders
// the version he has applied and offers the newer one as a card.
// The version of this document. A page that is already open compares it with
// the copy on the site and reloads itself when they differ, because a WebView or
// a tab keeps its document for as long as the process lives: without this, a
// deploy that changes the markup (a new control on a sheet, for instance) is
// invisible until something else reloads the page.
const DOC_V = '2026-12-26T10:22Z';
// Shown in the footer as 'web NN' so the running document can be identified
// with one question. Bump with every deploy that changes this file.
const WEB_BUILD = 'web 39';
const DOC_VERSION_URL = '../doc-version.json';

const CONTENT_V = 7;
const CHANGELOG = {
  2: [
    'غزالة جديدة مكان القلب',
    'شرايط وفيونكات على صناديق الهدايا',
  ],
  3: [
    'بقى في زرار في كل رسالة عند صاحب الشجرة: تخليها ظاهرة للزوار أو تفضل خاصة',
    'الرسايل خاصة بشكل افتراضي، ومحدش يشوفها غير لما صاحب الشجرة يظهرها بنفسه',
  ],
  4: [
    'أربع أشكال زينة جديدة: بابا نويل، الزحليقة، البيت، والشجرة',
    'كل أشكال الزينة القديمة اترسمت من جديد',
  ],
  7: [
    'قائمة الزينة بقت مرة واحدة لكل شكل، مش متكررة',
    'القلب اتشال من القائمة نهائي',
  ],
};
// The lead line he asked for: it says the update is only the ornament shapes,
// so nothing else in the app reads as changed.
const CHANGELOG_LEAD = 'زينة جديدة على الشجرة';

// Android's WebView can have DOM storage switched off, and then any touch of
// localStorage throws. That silently killed the update card: the version read
// failed and the card never opened. Every storage access goes through this,
// with an in-memory fallback so the page behaves the same either way.
const memStore = new Map();
const store = {
  get(key) {
    try { const v = localStorage.getItem(key); return v === null ? (memStore.has(key) ? memStore.get(key) : null) : v; }
    catch (e) { return memStore.has(key) ? memStore.get(key) : null; }
  },
  set(key, value) {
    memStore.set(key, String(value));
    try { localStorage.setItem(key, String(value)); } catch (e) {}
  },
  sessionGet(key) {
    try { return sessionStorage.getItem(key); } catch (e) { return memStore.get('s:' + key) || null; }
  },
  sessionSet(key, value) {
    memStore.set('s:' + key, String(value));
    try { sessionStorage.setItem(key, String(value)); } catch (e) {}
  },
};

const CONTENT_KEY = 'cn2content';
const CONTENT_SEEN = 'cn2content_seen';
// Per-user state on the server, so an applied update stays applied even when
// the browser or WebView has cleared its storage: the card must not come back
// for a version that is already live on this account.
let SERVER_APPLIED = 0;
let SERVER_DISMISSED = 0;
async function loadServerState() {
  if (!VIEWER_TOKEN || !VIEWER_SUB) return;
  try {
    const res = await fetch(SUPABASE_URL + '/rest/v1/content_state?user_id=eq.' + encodeURIComponent(VIEWER_SUB) + '&select=applied_version,dismissed_version', { headers: headers(), cache: 'no-store' });
    if (!res.ok) return;
    const rows = await res.json();
    const row = rows && rows[0];
    if (row) {
      SERVER_APPLIED = Number(row.applied_version) || 0;
      SERVER_DISMISSED = Number(row.dismissed_version) || 0;
      if (SERVER_APPLIED > appliedV()) store.set(CONTENT_KEY, SERVER_APPLIED);
      if (SERVER_DISMISSED > parseInt(store.get(CONTENT_SEEN) || '0', 10)) store.set(CONTENT_SEEN, SERVER_DISMISSED);
    }
  } catch (e) {}
}
async function saveServerState(patch) {
  if (!VIEWER_TOKEN || !VIEWER_SUB) return;
  try {
    await fetch(SUPABASE_URL + '/rest/v1/content_state?on_conflict=user_id', {
      method: 'POST',
      headers: { ...headers(), 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify(Object.assign({ user_id: VIEWER_SUB, updated_at: new Date().toISOString() }, patch)),
    });
  } catch (e) {}
}

const appliedV = () => {
  const v = parseInt(store.get(CONTENT_KEY) || '1', 10);
  return isNaN(v) ? 1 : v;
};
const hasV2 = () => appliedV() >= 2;
const newerContent = () => appliedV() < CONTENT_V;

const CATALOG_V1 = [
  ['orn_candy_cane', 'عصاية سكر'], ['orn_bauble', 'كرة'], ['orn_star', 'نجمة'],
  ['orn_snowman', 'رجل تلج'], ['orn_bell', 'جرس'], ['orn_gazelle', 'غزالة'],
  ['orn_gift_box', 'علبة هدية'], ['orn_reindeer', 'رنة'],
];
const CATALOG_V2 = [
  ['orn_candy_cane', 'عصاية سكر'], ['orn_bauble', 'كرة'], ['orn_star', 'نجمة'],
  ['orn_snowman', 'رجل تلج'], ['orn_bell', 'جرس'], ['orn_gazelle', 'غزالة'],
  ['orn_gift_box', 'علبة هدية'], ['orn_reindeer', 'رنة'],
  ['orn_santa', 'بابا نويل'], ['orn_sleigh', 'زحليقة'], ['orn_house', 'بيت'],
  ['orn_tree', 'شجرة'],
];
const IMG_V1 = {
  orn_candy_cane: 'cane', orn_bauble: 'bauble', orn_star: 'star', orn_snowman: 'snowman',
  orn_bell: 'bell', orn_heart: 'heart', orn_gift_box: 'gift', orn_reindeer: 'reindeer',
};
const IMG_V2 = {
  orn_candy_cane: 'cane', orn_bauble: 'bauble', orn_star: 'star', orn_snowman: 'snowman',
  orn_bell: 'bell', orn_gazelle: 'gazelle', orn_gift_box: 'gift', orn_reindeer: 'reindeer',
  orn_santa: 'orn_santa', orn_sleigh: 'orn_sleigh', orn_house: 'orn_house',
  orn_tree: 'orn_tree',
};
// One catalog for everyone. The V1/V2 split existed because V1 still had the
// heart; the heart is gone, so a visitor sees the same twelve shapes whether or
// not they have applied the newer art. Old decorations still resolve through
// RETIRED.
const catalog = () => CATALOG_V2;
const SHAPE_AR = Object.fromEntries([...CATALOG_V1, ...CATALOG_V2]);
const SHAPE_IMG = { ...IMG_V1, ...IMG_V2 };
// A tree decorated before a swap keeps its decorations: the old key still
// resolves to art instead of a missing image.
const RETIRED = { orn_heart: 'gazelle' };
const artFor = (key) => {
  if (!hasV2() && key === 'orn_heart') return 'heart';
  // A decoration already hung keeps its own art even for a visitor who has not
  // applied the newer content: it must never change shape under them.
  return (hasV2() ? IMG_V2 : IMG_V1)[key] || SHAPE_IMG[key] || RETIRED[key] || 'cane';
};
const labelFor = (key) => SHAPE_AR[key] || (RETIRED[key] ? 'غزالة' : '');

// The tree art itself is versioned too: the ribbons on the gift boxes only
// appear once the newer content is applied.
function applyTreeArt() {
  const img = document.getElementById('tree-img');
  if (!img) return;
  if (hasV2()) {
    img.src = './img/tree-bare.webp';
    img.srcset = './img/tree-bare-1x.webp 236w, ./img/tree-bare.webp 430w';
  } else {
    img.src = './img/tree-bare-v1.webp';
    img.srcset = './img/tree-bare-v1-1x.webp 236w, ./img/tree-bare-v1.webp 430w';
  }
}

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

// --------------------------------------------------------------- placement
// One layout per ornament count, computed against the tree's own silhouette.
// The crown-to-skirt height is split into horizontal bands, the count is shared
// out across the bands by how wide each one is, and each band's ornaments are
// spread evenly across the usable width of that row. A band holding a single
// ornament alternates left and right so the tree stays balanced, and one
// ornament on its own gets the centre. The radius is a function of the count
// only, never of the order the ornaments arrived in, so the same tree looks the
// same however it was built up.
// Every entry was checked geometrically: no two ornament circles touch at any
// count from 1 to 24, with a minimum gap of 16% of a diameter. Nothing is
// shrunk to fit and no placement is nudged off the test: a count that could not
// be laid out without overlap would simply not be in this table.
// Each entry is [radius in px on the 671px scene, [[u, v], ...]] with u across
// and v down as fractions of the scene.
const IMG_H = 671;

const LAYOUTS = [
  [26,[[0.4988,0.44]]],
  [24,[[0.4977,0.255],[0.5675,0.605]]],
  [24,[[0.4977,0.255],[0.522,0.43],[0.4371,0.605]]],
  [24,[[0.4977,0.255],[0.5286,0.3717],[0.4386,0.4883],[0.5675,0.605]]],
  [24,[[0.4977,0.255],[0.5197,0.3425],[0.4618,0.43],[0.5751,0.5175],[0.4371,0.605]]],
  [20.25,[[0.4929,0.255],[0.5327,0.325],[0.4555,0.395],[0.5557,0.465],[0.4251,0.535],[0.5723,0.605]]],
  [24,[[0.4977,0.255],[0.5181,0.3425],[0.4646,0.43],[0.4093,0.5175],[0.6233,0.5175],[0.3837,0.605],[0.6209,0.605]]],
  [22.59,[[0.4961,0.255],[0.4316,0.3717],[0.559,0.3717],[0.3851,0.4883],[0.6149,0.4883],[0.3804,0.605],[0.5023,0.605],[0.6242,0.605]]],
  [21.69,[[0.495,0.255],[0.4295,0.3717],[0.5611,0.3717],[0.383,0.4883],[0.5,0.4883],[0.617,0.4883],[0.3783,0.605],[0.5023,0.605],[0.6263,0.605]]],
  [20.25,[[0.4933,0.255],[0.5299,0.325],[0.4192,0.395],[0.5808,0.395],[0.3889,0.465],[0.6041,0.465],[0.3704,0.535],[0.6134,0.535],[0.375,0.605],[0.6296,0.605]]],
  [20.25,[[0.4933,0.255],[0.4471,0.325],[0.5575,0.325],[0.4192,0.395],[0.5808,0.395],[0.3889,0.465],[0.6041,0.465],[0.3704,0.535],[0.6134,0.535],[0.375,0.605],[0.6296,0.605]]],
  [20.25,[[0.4933,0.255],[0.4471,0.325],[0.5575,0.325],[0.4192,0.395],[0.5808,0.395],[0.3889,0.465],[0.6041,0.465],[0.3704,0.535],[0.6134,0.535],[0.375,0.605],[0.5023,0.605],[0.6296,0.605]]],
  [20.25,[[0.4933,0.255],[0.4471,0.325],[0.5575,0.325],[0.4192,0.395],[0.5808,0.395],[0.3889,0.465],[0.6041,0.465],[0.3704,0.535],[0.4919,0.535],[0.6134,0.535],[0.375,0.605],[0.5023,0.605],[0.6296,0.605]]],
  [20.03,[[0.4931,0.255],[0.4466,0.325],[0.558,0.325],[0.4187,0.395],[0.5813,0.395],[0.3884,0.465],[0.4965,0.465],[0.6046,0.465],[0.3699,0.535],[0.4919,0.535],[0.6139,0.535],[0.3745,0.605],[0.5023,0.605],[0.6301,0.605]]],
  [16.87,[[0.4894,0.255],[0.4486,0.3133],[0.5468,0.3133],[0.4183,0.3717],[0.5723,0.3717],[0.4207,0.43],[0.5631,0.43],[0.3718,0.4883],[0.5,0.4883],[0.6282,0.4883],[0.3741,0.5467],[0.6235,0.5467],[0.3671,0.605],[0.5023,0.605],[0.6375,0.605]]],
  [16.87,[[0.4894,0.255],[0.4486,0.3133],[0.5468,0.3133],[0.4183,0.3717],[0.5723,0.3717],[0.4207,0.43],[0.5631,0.43],[0.3718,0.4883],[0.5,0.4883],[0.6282,0.4883],[0.3741,0.5467],[0.4988,0.5467],[0.6235,0.5467],[0.3671,0.605],[0.5023,0.605],[0.6375,0.605]]],
  [14.46,[[0.4866,0.255],[0.4545,0.305],[0.5501,0.305],[0.443,0.355],[0.5594,0.355],[0.401,0.405],[0.6036,0.405],[0.3871,0.455],[0.6105,0.455],[0.3545,0.505],[0.4988,0.505],[0.6431,0.505],[0.3453,0.555],[0.4977,0.555],[0.6501,0.555],[0.3615,0.605],[0.6431,0.605]]],
  [14.46,[[0.4866,0.255],[0.4545,0.305],[0.5501,0.305],[0.443,0.355],[0.5594,0.355],[0.401,0.405],[0.6036,0.405],[0.3871,0.455],[0.6105,0.455],[0.3545,0.505],[0.4988,0.505],[0.6431,0.505],[0.3453,0.555],[0.4977,0.555],[0.6501,0.555],[0.3615,0.605],[0.5023,0.605],[0.6431,0.605]]],
  [14.46,[[0.4866,0.255],[0.4545,0.305],[0.5501,0.305],[0.443,0.355],[0.5594,0.355],[0.401,0.405],[0.6036,0.405],[0.3871,0.455],[0.4988,0.455],[0.6105,0.455],[0.3545,0.505],[0.4988,0.505],[0.6431,0.505],[0.3453,0.555],[0.4977,0.555],[0.6501,0.555],[0.3615,0.605],[0.5023,0.605],[0.6431,0.605]]],
  [14.46,[[0.4866,0.255],[0.4545,0.305],[0.5501,0.305],[0.443,0.355],[0.5594,0.355],[0.401,0.405],[0.5023,0.405],[0.6036,0.405],[0.3871,0.455],[0.4988,0.455],[0.6105,0.455],[0.3545,0.505],[0.4988,0.505],[0.6431,0.505],[0.3453,0.555],[0.4977,0.555],[0.6501,0.555],[0.3615,0.605],[0.5023,0.605],[0.6431,0.605]]],
  [11.11,[[0.4677,0.255],[0.5277,0.255],[0.4258,0.325],[0.5023,0.325],[0.5788,0.325],[0.3979,0.395],[0.466,0.395],[0.534,0.395],[0.6021,0.395],[0.3677,0.465],[0.4536,0.465],[0.5394,0.465],[0.6253,0.465],[0.3491,0.535],[0.4443,0.535],[0.5395,0.535],[0.6347,0.535],[0.3537,0.605],[0.4528,0.605],[0.5518,0.605],[0.6509,0.605]]],
  [11.11,[[0.4677,0.255],[0.5277,0.255],[0.4258,0.325],[0.5023,0.325],[0.5788,0.325],[0.3979,0.395],[0.466,0.395],[0.534,0.395],[0.6021,0.395],[0.3677,0.465],[0.4536,0.465],[0.5394,0.465],[0.6253,0.465],[0.3491,0.535],[0.4443,0.535],[0.5395,0.535],[0.6347,0.535],[0.3537,0.605],[0.428,0.605],[0.5023,0.605],[0.5766,0.605],[0.6509,0.605]]],
  [11.11,[[0.4677,0.255],[0.5277,0.255],[0.4258,0.325],[0.5023,0.325],[0.5788,0.325],[0.3979,0.395],[0.466,0.395],[0.534,0.395],[0.6021,0.395],[0.3677,0.465],[0.4536,0.465],[0.5394,0.465],[0.6253,0.465],[0.3491,0.535],[0.4205,0.535],[0.4919,0.535],[0.5633,0.535],[0.6347,0.535],[0.3537,0.605],[0.428,0.605],[0.5023,0.605],[0.5766,0.605],[0.6509,0.605]]],
  [11.11,[[0.4677,0.255],[0.5277,0.255],[0.4258,0.325],[0.5023,0.325],[0.5788,0.325],[0.3979,0.395],[0.466,0.395],[0.534,0.395],[0.6021,0.395],[0.3677,0.465],[0.4321,0.465],[0.4965,0.465],[0.5609,0.465],[0.6253,0.465],[0.3491,0.535],[0.4205,0.535],[0.4919,0.535],[0.5633,0.535],[0.6347,0.535],[0.3537,0.605],[0.428,0.605],[0.5023,0.605],[0.5766,0.605],[0.6509,0.605]]]
];

// Ornament height as a fraction of the scene, from the layout's pixel radius.
function layoutFor(count) {
  const L = LAYOUTS[Math.min(count, LAYOUTS.length) - 1];
  if (!L) return null;
  const h = (2 * L[0]) / IMG_H;
  return { h: h, points: L[1] };
}

// ------------------------------------------------------------------- data
let treeRow = null;
let decorations = [];

async function getJSON(url) {
  const res = await fetch(url, { headers: headers() });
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
  const rows = await getJSON(SUPABASE_URL + '/rest/v1/christmas_trees?slug=eq.' + encodeURIComponent(SLUG) + '&select=id,slug,title,topper,owner_id');
  treeRow = rows[0];
  if (!treeRow) { document.getElementById('title').textContent = 'الشجرة مش موجودة'; return; }
  document.getElementById('title').textContent = treeRow.title || 'شجرة';
  applyTopper(treeRow.topper);
  await loadDecorations();
}

async function loadDecorations() {
  // Two paths, deliberately. Only the tree's owner asks for the greeting text;
  // a visitor's request never mentions it, so the field cannot come back at all
  // rather than coming back null. The row-level policy still guards the owner's
  // request, but a privacy feature should not rest on one layer alone.
  const isOwner = !!(VIEWER_SUB && treeRow && treeRow.owner_id === VIEWER_SUB);
  const select = isOwner
    ? 'id,slot,catalog_key,tree_greetings(id,sender_name,is_anonymous,is_public,message,owner_reply,created_at)'
    : 'id,slot,catalog_key';
  const rows = await getJSON(
    SUPABASE_URL + '/rest/v1/tree_decorations?tree_id=eq.' + treeRow.id +
    '&select=' + select + '&order=slot'
  );
  decorations = rows;
  render();
  document.getElementById('count').textContent = rows.length ? arNum(rows.length) + ' زينة' : 'لسه مفيش زينة';
}

function render() {
  const layer = document.getElementById('orn-layer');
  layer.textContent = '';
  const ordered = [...decorations].sort((a, b) => (a.slot || 0) - (b.slot || 0));
  const layout = layoutFor(ordered.length);
  if (!layout) return;
  const h = layout.h, points = layout.points;
  for (let i = 0; i < ordered.length; i++) {
    const deco = ordered[i];
    const spot = points[i % points.length];
    const u = spot[0], v = spot[1];
    const img = document.createElement('img');
    img.className = 'orn';
    img.src = './orn/' + artFor(deco.catalog_key) + '.webp';
    img.alt = SHAPE_AR[deco.catalog_key] || '';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.style.left = (u * 100).toFixed(2) + '%';
    img.style.top = (v * 100).toFixed(2) + '%';
    // One size for the whole count: the layout's radius, so a bigger tree of
    // ornaments never means smaller baubles.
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

// An ornament sent anonymously shows as "مجهول" and never carries the sender's
// name: the database stores the flag and keeps sender_name empty for it.
function senderLabel(g) {
  return g.is_anonymous ? 'مجهول' : (g.sender_name || '');
}

function openSheet(deco) {
  const g = greetingOf(deco);
  // A greeting is private until its owner publishes it, so the row simply is
  // not there for anyone else. Say that plainly instead of showing a blank.
  const isPrivate = !g || Object.keys(g).length === 0;
  document.getElementById('sheet-name').textContent = isPrivate ? 'رسالة خاصة' : senderLabel(g);
  document.getElementById('sheet-msg').textContent = isPrivate
    ? 'الرسالة دي لصاحب الشجرة بس'
    : (g.message || '');
  const visibility = !isPrivate && g.is_public === false ? 'خاصة' : '';
  document.getElementById('sheet-meta').textContent =
    [labelFor(deco.catalog_key), arDate(g.created_at), visibility].filter(Boolean).join(' · ');
  document.getElementById('sheet-img').src = './orn/' + artFor(deco.catalog_key) + '.webp';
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
  // Only the tree's owner gets the visibility switch, and only on his own tree.
  // Off is private, which is the default. The write is verified by reading the
  // row back, because PostgREST answers 204 for a PATCH that matched no row -
  // a token that has expired looks exactly like success otherwise.
  const row = document.getElementById('sheet-publish-row');
  const toggle = document.getElementById('sheet-publish-toggle');
  const note = document.getElementById('sheet-publish-note');
  const isOwner = !!(VIEWER_SUB && treeRow && treeRow.owner_id === VIEWER_SUB);
  if (note) note.textContent = '';
  if (row && toggle) {
    if (isOwner && !isPrivate && g.id) {
      row.style.display = 'flex';
      toggle.checked = g.is_public === true;
      toggle.disabled = false;
      row.onapply = async (want) => {
        toggle.disabled = true;
        if (note) note.textContent = '';
        try {
          const res = await fetch(SUPABASE_URL + '/rest/v1/tree_greetings?id=eq.' + encodeURIComponent(g.id), {
            method: 'PATCH',
            headers: { ...headers(), 'Content-Type': 'application/json', Prefer: 'return=minimal' },
            body: JSON.stringify({ is_public: want }),
          });
          if (!res.ok) throw new Error('patch ' + res.status);
          const readBack = async () => {
            const check = await getJSON(SUPABASE_URL + '/rest/v1/tree_greetings?id=eq.' + encodeURIComponent(g.id) + '&select=is_public');
            return Array.isArray(check) && check[0] ? check[0].is_public : null;
          };
          let now = await readBack();
          if (now !== want) {
            await new Promise((r) => setTimeout(r, 800));
            now = await readBack();
          }
          if (now !== want) throw new Error('unchanged');
          await loadDecorations();
          openSheet(deco);
          return;
        } catch (e) {
          // The session behind this page may be stale. Only the app can refresh
          // it, so ask, wait a moment, and try the write once more.
          notifyParent({ type: 'cn2:needToken' });
          await new Promise((r) => setTimeout(r, 1200));
          try {
            const res2 = await fetch(SUPABASE_URL + '/rest/v1/tree_greetings?id=eq.' + encodeURIComponent(g.id), {
              method: 'PATCH',
              headers: { ...headers(), 'Content-Type': 'application/json', Prefer: 'return=minimal' },
              body: JSON.stringify({ is_public: want }),
            });
            if (!res2.ok) throw new Error('patch ' + res2.status);
            const check2 = await getJSON(SUPABASE_URL + '/rest/v1/tree_greetings?id=eq.' + encodeURIComponent(g.id) + '&select=is_public');
            const now2 = Array.isArray(check2) && check2[0] ? check2[0].is_public : null;
            if (now2 !== want) throw new Error('unchanged');
            await loadDecorations();
            openSheet(deco);
            return;
          } catch (_) { /* fall through to the message */ }
          toggle.checked = !want;
          if (note) {
            note.textContent = 'مش قادر أغيّرها دلوقتي. جرّب تقفل التطبيق وتفتحه.';
            note.scrollIntoView({ block: 'nearest' });
          }
        } finally {
          toggle.disabled = false;
        }
      };
    } else {
      row.style.display = 'none';
      row.onapply = null;
    }
  }

  const replyBtn = document.getElementById('sheet-reply-btn');
  const embedded = EMBED || (window.parent && window.parent !== window);
  replyBtn.style.display = embedded && !isPrivate ? '' : 'none';
  replyBtn.onclick = () => notifyParent({
    type: 'cn2:reply',
    decorationId: deco.id || null,
    slot: deco.slot || null,
    sender: senderLabel(g),
    message: g.message || '',
  });
  if (!openPanel('sheet')) { queuePanel('sheet'); return; }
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
  // Rebuilt, never appended to: this runs again after a content update is
  // applied, and appending is what put every ornament in the list twice.
  chips.replaceChildren();
  const seen = new Set();
  for (const [key, label] of catalog()) {
    // One entry per key, whatever the catalog does later.
    if (seen.has(key)) continue;
    seen.add(key);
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

async function addOrnament(catalogKey, name, message, anonymous) {
  const slotRes = await fetch(SUPABASE_URL + '/rest/v1/rpc/first_free_slot', {
    method: 'POST', headers: { ...headers(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_slug: SLUG }),
  });
  if (!slotRes.ok) throw new Error('slot');
  const slot = await slotRes.json();
  if (!slot) throw new Error('tree_full');
  let visitor = store.get('visitor');
  if (!visitor) { visitor = Math.random().toString(36).slice(2); store.set('visitor', visitor); }
  const res = await fetch(SUPABASE_URL + '/rest/v1/rpc/add_decoration', {
    method: 'POST', headers: { ...headers(), 'Content-Type': 'application/json' },
    body: JSON.stringify({
      p_slug: SLUG, p_catalog_key: catalogKey, p_slot: slot,
      p_sender_name: anonymous ? '' : name, p_message: message,
      p_visitor_key: 'web-' + visitor, p_anonymous: !!anonymous,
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

// The app asks for a refresh instead of reloading the page after it adds an
// ornament itself: the page refetches the decorations and re-renders, and the
// tree image, the sprites and the layout stay exactly as they are.
window.cn2Reload = () => loadDecorations().catch(() => {});

// GitHub Pages serves this page with cache-control: max-age=600, and an Android
// WebView will happily reuse it, so a device can sit on an old copy of the page
// and never see a new update card. On every load, ask for the current content
// version with caching bypassed; if the server is ahead of the code running
// here, reload once with a cache-busting query so the new page is fetched.
window.cn2CheckFresh = async () => {
  try {
    const res = await fetch('./content-version.json?cb=' + Date.now(), { cache: 'no-store' });
    if (!res.ok) return;
    const info = await res.json();
    const serverV = Number(info && info.contentVersion);
    if (serverV && serverV > CONTENT_V && !store.sessionGet('cn2fresh')) {
      store.sessionSet('cn2fresh', '1');
      const u = new URL(location.href);
      u.searchParams.set('cb', String(Date.now()));
      location.replace(u.toString());
    }
  } catch (e) {}
};

// --------------------------------------------------------- content update UI
// Shown once on open when a newer content version exists, and reachable later
// from the pill in the header. Nothing is applied until the button is pressed.
async function wireContentCard() {
  const card = document.getElementById('pack');
  const pill = document.getElementById('pack-btn');
  if (!card) return;
  const sub = document.getElementById('pack-sub');
  if (sub) sub.textContent = CHANGELOG_LEAD;
  const list = document.getElementById('pack-list');
  list.textContent = '';
  for (const line of (CHANGELOG[CONTENT_V] || [])) {
    const li = document.createElement('li');
    li.textContent = line;
    list.appendChild(li);
  }
  await loadServerState();
  const openCard = () => { if (openPanel('pack')) pill.classList.remove('on'); else queuePanel('pack'); };
  const closeCard = () => card.classList.remove('open');
  const seen = parseInt(store.get(CONTENT_SEEN) || '0', 10);
  // The card opens by itself only when nothing else is on screen. If a sheet is
  // open, the pill is the way in: a card that pops up the moment a sheet closes
  // reads as the sheet refusing to close.
  if (newerContent() && seen < CONTENT_V && !anyPanelOpen()) {
    if (!openPanel('pack')) queuePanel('pack'); else pill.classList.remove('on');
  } else if (newerContent()) {
    pill.classList.add('on');
  }

  pill.onclick = openCard;
  document.getElementById('pack-later').onclick = () => {
    store.set(CONTENT_SEEN, CONTENT_V);
    saveServerState({ dismissed_version: CONTENT_V });
    closeCard();
    if (newerContent()) pill.classList.add('on');
  };
  document.getElementById('pack-go').onclick = () => {
    const btn = document.getElementById('pack-go');
    btn.disabled = true;
    btn.textContent = 'بيتحدّث…';
    // Applying is local: the art is already served, so this is the pointer move
    // plus a repaint. Nothing reloads and the page never goes blank.
    store.set(CONTENT_KEY, CONTENT_V);
    store.set(CONTENT_SEEN, CONTENT_V);
    saveServerState({ applied_version: CONTENT_V, dismissed_version: CONTENT_V });
    applyTreeArt();
    buildChips();
    loadDecorations().catch(() => {});
    setTimeout(() => {
      btn.disabled = false;
      btn.textContent = 'تحديث';
      closeCard();
      pill.classList.remove('on');
      notifyParent({ type: 'cn2:updated', slug: SLUG, action: 'content' });
    }, 260);
  };
}



// Is this document the deployed one? Called on boot, while the page is open, and
// when it comes back to the foreground. One reload attempt per live version, so
// a stale marker can never turn into a loop.
async function cn2CheckDoc() {
  try {
    const res = await fetch(DOC_VERSION_URL + '?t=' + Date.now(), { cache: 'no-store' });
    if (!res.ok) return;
    const doc = await res.json();
    const live = doc && doc.docVersion;
    if (!live || live === DOC_V) return;
    // Reload straight away, even with a sheet open: a stale document is worse
    // than a lost draft, because it shows controls that no longer work. The only
    // guard is a 20-second floor, so a deploy caught mid-rollout cannot loop.
    const last = parseInt(store.sessionGet('cn2docreloadat') || '0', 10);
    if (Date.now() - last < 20000) return;
    store.sessionSet('cn2docreloadat', String(Date.now()));
    const url = new URL(location.href);
    url.searchParams.set('v', Date.now());
    location.replace(url.toString());
  } catch (e) {}
}


// ---------------------------------------------------------------- telemetry
// Which document is this? Reported to the server, not printed on screen: one
// row per load, plus one row per tap on a sheet control, so a control that does
// not respond can be traced to whether the tap even arrived.
function reportEvent(kind, detail) {
  try {
    fetch(SUPABASE_URL + '/rest/v1/page_events', {
      method: 'POST',
      headers: { ...headers(), 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify([{ slug: SLUG, doc_version: WEB_BUILD, embed: !!EMBED, kind, detail: detail || null }]),
      keepalive: true,
    }).catch(() => {});
  } catch (e) {}
}

// One sheet at a time. Panels are absolutely positioned and slide over each
// other, so anything that wants to open waits until nothing else is open.
const PANELS = ['sheet', 'form', 'pack'];
function anyPanelOpen() {
  return PANELS.some(function (p) { const el = document.getElementById(p); return el && el.classList.contains('open'); });
}
// The app asks this before reloading the page on resume, so a reload never
// throws away something half-typed in an open panel.
window.cn2AnyPanelOpen = anyPanelOpen;
function openPanel(id) {
  const el = document.getElementById(id);
  if (!el) return false;
  if (anyPanelOpen()) return false;
  el.style.display = '';
  el.classList.add('open');
  return true;
}

/// Closing takes the panel out of layout once it has slid away. A transform-only
/// close depends on the compositor repainting, and in some WebViews it does not:
/// the panel stays on screen and the close button looks dead.
function closePanel(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('open');
  setTimeout(() => {
    if (!el.classList.contains('open')) el.style.display = 'none';
  }, 200);
}
let pendingPanel = null;
function queuePanel(id) { pendingPanel = id; tryShowPending(); }
function tryShowPending() {
  if (!pendingPanel || anyPanelOpen()) return;
  const id = pendingPanel;
  pendingPanel = null;
  openPanel(id);
}

// ------------------------------------------------------------- app offer
/// Opens the form, waiting for a panel to close if one is open.
function openAddForm() {
  if (!openPanel('form')) queuePanel('form');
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
    document.body.classList.add('embed');
    document.querySelector('header').style.display = 'none';
    document.getElementById('share').style.display = 'none';
    // Inside the app this is the owner looking at his own tree. He cannot
    // decorate for himself: his friends do that through the link. The add
    // control is removed from the document, not disabled or hidden, and the
    // form it opens goes with it.
    const addBtn = document.getElementById('add-btn');
    if (addBtn) addBtn.remove();
    const corner = document.getElementById('getapp-corner');
    if (corner) corner.remove();
    // Nothing but the tree inside the app: no credit, no marker.
    const credit = document.querySelector('#bottom .credit');
    if (credit) credit.remove();
    const form = document.getElementById('form');
    if (form) form.remove();
    const bottom = document.getElementById('bottom');
    if (bottom) bottom.style.paddingTop = '0';
  }
  buildChips();
  applyTreeArt();
  snow();
  // The content card is an app thing. On the open web there is no card, no pill
  // and nothing about updates; the freshness check still runs, silently.
  if (EMBED) {
    wireContentCard();
  } else {
    const pill = document.getElementById('pack-btn');
    if (pill) pill.remove();
    const card = document.getElementById('pack');
    if (card) card.remove();
  }
  const mark = document.getElementById('doc-mark');
  if (mark) mark.remove();
  reportEvent('load');
  cn2CheckFresh();
  cn2CheckDoc();
  // The app keeps this page alive across backgrounding, so a page loaded once
  // would never see a newer content version. Re-check while it is open and when
  // it comes back to the foreground.
  setInterval(cn2CheckFresh, 60000);
  setInterval(cn2CheckDoc, 60000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) { cn2CheckFresh(); cn2CheckDoc(); }
  });

  document.getElementById('share').onclick = async () => {
    const btn = document.getElementById('share');
    // The share link is the landing page plus this tree's slug, so whoever
    // opens it gets this tree and not a generic page.
    const root = location.origin + location.pathname.replace(/tree\/?$/, '');
    const link = root + '?t=' + encodeURIComponent(SLUG);
    try { await navigator.clipboard.writeText(link); btn.textContent = '✓'; }
    catch (e) { btn.textContent = '…'; }
    setTimeout(() => { btn.textContent = '⇪'; }, 1600);
  };
  const addBtnEl = document.getElementById('add-btn');
  if (addBtnEl) addBtnEl.onclick = openAddForm;
  // The visibility switch is driven from its row, in the capture phase. The
  // input's own change event is not relied on: a tap that the WebView delivers
  // to the label but not to the input would otherwise leave the control dead.
  document.addEventListener('click', (event) => {
    const row = event.target && event.target.closest ? event.target.closest('#sheet-publish-row') : null;
    if (!row) return;
    event.preventDefault();
    event.stopPropagation();
    const tg = document.getElementById('sheet-publish-toggle');
    if (!tg || tg.disabled) return;
    const want = !tg.checked;
    tg.checked = want;
    if (typeof row.onapply === 'function') row.onapply(want);
  }, true);

  // Closing is delegated to the document, in the capture phase: a panel whose
  // own handler was never bound, or was replaced, still closes. Anything waiting
  // behind it is dropped rather than shown.
  // Record what actually reaches a sheet control, before anything decides what to
  // do with it. This is the only way to tell a swallowed tap from a dead handler.
  document.addEventListener('pointerdown', (event) => {
    const t = event.target;
    if (!t || !t.closest || !t.closest('#sheet')) return;
    const info = { tag: t.tagName, id: t.id || '', cls: String(t.className || ''), x: Math.round(event.clientX), y: Math.round(event.clientY), vw: innerWidth, vh: innerHeight };
    reportEvent('sheet-tap', info);
  }, true);

  document.addEventListener('click', (event) => {
    const closer = event.target && event.target.closest ? event.target.closest('[data-close]') : null;
    if (!closer) return;
    event.preventDefault();
    event.stopPropagation();
    closePanel(closer.dataset.close);
    pendingPanel = null;
  }, true);
  document.getElementById('sheet').addEventListener('click', (e) => {
    if (e.target.id === 'sheet') closePanel('sheet');
  });
  // "إرسال مجهول" waives the name: the field is cleared and locked, and the
  // ornament is stored with the anonymous flag instead of a name.
  const anonBox = document.getElementById('anon');
  const anonWrap = document.getElementById('anon-wrap');
  const nameInput = document.getElementById('name');
  anonBox.onchange = () => {
    const on = anonBox.checked;
    anonWrap.classList.toggle('on', on);
    nameInput.disabled = on;
    nameInput.value = '';
    nameInput.placeholder = on ? 'هيظهر باسم مجهول' : 'اسمك';
    document.getElementById('err').textContent = '';
  };

  document.getElementById('send').onclick = async () => {
    const anonymous = anonBox.checked;
    const name = anonymous ? '' : nameInput.value.trim();
    const message = document.getElementById('message').value.trim();
    const err = document.getElementById('err');
    err.textContent = '';
    if (!anonymous && !name) { err.textContent = 'اكتب اسمك'; return; }
    if (!message) { err.textContent = 'اكتب رسالتك'; return; }
    const btn = document.getElementById('send');
    btn.disabled = true;
    try {
      await addOrnament(picked, name, message, anonymous);
      document.getElementById('form').classList.remove('open');
      document.getElementById('message').value = '';
      anonBox.checked = false;
      anonBox.onchange();
    } catch (e) {
      const code = String(e.message || e);
      err.textContent = code.includes('full') ? 'الشجرة اتملت، جرب شجرة تانية'
        : code.includes('rate') ? 'علّقت كتير في وقت قصير، استنى شوية'
        : 'مش قادر أعلقها دلوقتي، جرب تاني';
    } finally { btn.disabled = false; }
  };

  loadTree().catch(() => { document.getElementById('count').textContent = 'مش قادر أوصل للسيرفر'; });
});
