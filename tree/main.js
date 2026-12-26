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
const DOC_V = '2026-12-26T12:01Z';
// Shown in the footer as 'web NN' so the running document can be identified
// with one question. Bump with every deploy that changes this file.
const WEB_BUILD = 'web 52';
const DOC_VERSION_URL = '../doc-version.json';

const CONTENT_V = 22;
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
  8: [
    'أربع أشكال للشجرة، تختار منها اللي يعجبك',
    'أي زينة من الزينة تقدر تكون فوق الشجرة، مش النجمة بس',
    'اسمك وصورتك على شجرتك، وكارت صغير فيه الاسم والصورة لأي حد يفتحها',
  ],
  9: [
    'أربع أشكال للشجرة، تختار منها اللي يعجبك',
    'أي زينة من الزينة تقدر تكون فوق الشجرة، مش النجمة بس',
    'اسمك وصورتك على شجرتك، وكارت صغير فيه الاسم والصورة لأي حد يفتحها',
    'مفتاح إظهار الرسالة بقى يشتغل من أول مرة',
  ],
  10: [
    'أربع أشكال للشجرة، تختار منها اللي يعجبك',
    'أي زينة من الزينة تقدر تكون فوق الشجرة، مش النجمة بس',
    'اسمك وصورتك على شجرتك، وكارت صغير فيه الاسم والصورة لأي حد يفتحها',
    'مفتاح إظهار الرسالة بقى يشتغل من أول مرة',
    'الشجرة في التطبيق بقت تعرض الزينة كلها صح',
  ],
  11: [
    'أربع أشكال للشجرة، تختار منها اللي يعجبك',
    'أي زينة من الزينة تقدر تكون فوق الشجرة، مش النجمة بس',
    'اسمك وصورتك على شجرتك، وكارت صغير فيه الاسم والصورة لأي حد يفتحها',
    'مفتاح إظهار الرسالة بقى يشتغل من أول مرة',
    'الشجرة في التطبيق بقت تعرض الزينة كلها صح',
  ],
  12: [
    'أربع أشكال للشجرة، تختار منها اللي يعجبك',
    'أي زينة من الزينة تقدر تكون فوق الشجرة، مش النجمة بس',
    'اسمك وصورتك على شجرتك، وكارت صغير فيه الاسم والصورة لأي حد يفتحها',
    'مفتاح إظهار الرسالة بقى يشتغل من أول مرة',
    'الشجرة في التطبيق بقت تعرض الزينة كلها صح',
    'الزينة اللي مش متاحة مش هتظهر في القائمة، ولو حصلت مشكلة الرسالة هتقول السبب',
  ],
  13: [
    'الزينة اللي مش متاحة مش هتظهر في القائمة، ولو حصلت مشكلة الرسالة هتقول السبب',
    'مفتاح إظهار الرسالة بقى بيسجّل اللي حصل عشان نعرف يوقف فين',
  ],
  14: [
    'الزينة اللي مش متاحة مش هتظهر في القائمة، ولو حصلت مشكلة الرسالة هتقول السبب',
    'مفتاح إظهار الرسالة بيطلب جلسة جديدة من التطبيق وقت الضغط نفسه، ومش بيقفل لوحده من غير سبب',
  ],
  15: [
    'مفتاح إظهار الرسالة بقى التطبيق نفسه هو اللي بيكتبه، فمش بيتأثر بتوكن قديم',
  ],
  16: [
    'مفتاح إظهار الرسالة بقى التطبيق نفسه هو اللي بيكتبه، فمش بيتأثر بتوكن قديم',
  ],
  17: [
    'الشجرة بقت تاخد الشاشة كلها في التطبيق، مفيش فراغ تحتها',
  ],
  18: [
    'الشجرة بقت تاخد الشاشة كلها في التطبيق، مفيش فراغ تحتها',
    'لما تدوس على إشعار زينة، بيفتحلك الزينة نفسها على الشجرة',
  ],
  19: [
    'الشجرة بقت تاخد الشاشة كلها في التطبيق، مفيش فراغ تحتها',
    'لما تدوس على إشعار زينة، بيفتحلك الزينة نفسها على الشجرة',
  ],
  20: [
    'التلج بقى كريستالات زي الألماظ',
  ],
  21: [
    'لو التعديل ماوصلش للسيرفر، الصفحة هتقولك إنه مانجحش بدل ما يبان إنه اتحفظ',
  ],
  22: [
    'لو التعديل ماوصلش للسيرفر، الصفحة هتقولك إنه مانجحش بدل ما يبان إنه اتحفظ',
    'الشجرة بقت تظهر مرة واحدة بعد ما تصميمها وزينتها يجهزوا، مفيش شكل افتراضي بيعدي الأول',
  ],
};
// The lead line he asked for: it says the update is only the ornament shapes,
// so nothing else in the app reads as changed.
const CHANGELOG_LEAD = 'جديد الشجرة';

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
  if (!VIEWER_TOKEN || !VIEWER_SUB) return false;
  try {
    const res = await fetch(SUPABASE_URL + '/rest/v1/content_state?on_conflict=user_id', {
      method: 'POST',
      headers: { ...headers(), 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=representation' },
      body: JSON.stringify(Object.assign({ user_id: VIEWER_SUB, updated_at: new Date().toISOString() }, patch)),
    });
    if (!res.ok) { reportEvent('state_write', 'http ' + res.status); return false; }
    // One row for this user is the only success; an empty list means the write
    // landed nowhere and the caller must not treat it as saved.
    const rows = await res.json().catch(() => null);
    if (!Array.isArray(rows) || rows.length !== 1) {
      reportEvent('state_write', 'rows ' + (Array.isArray(rows) ? rows.length : 'none'));
      return false;
    }
    return true;
  } catch (e) {
    reportEvent('state_write', String(e && e.message ? e.message : e));
    return false;
  }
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
// The picker shows what the server will actually accept. The database is the
// authority on which ornaments are live, so a key the server rejects can never
// be offered: that is exactly how "بابا نويل" was selectable and then refused.
let activeOrnKeys = null;
const catalog = () => (activeOrnKeys
  ? CATALOG_V2.filter(([key]) => activeOrnKeys.has(key))
  : CATALOG_V2);
async function loadActiveCatalog() {
  try {
    const rows = await getJSON(SUPABASE_URL +
      '/rest/v1/decoration_catalog?kind=eq.ornament&is_active=eq.true&select=key');
    if (Array.isArray(rows) && rows.length) {
      activeOrnKeys = new Set(rows.map((r) => r.key));
    }
  } catch (e) {
    activeOrnKeys = null;
  }
}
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
// Four designs, all drawn on the same 430x671 canvas, so the scene, the
// topper and the ornament layer keep their coordinates whichever one is
// chosen. The fir keeps its two art versions (the newer one redraws the gift
// ribbons); the three newer designs are new, so they have one version each.
const TREE_ART = {
  fir: { src: 'tree-bare', small: 'tree-bare-1x', v1: 'tree-bare-v1', v1small: 'tree-bare-v1-1x' },
  classic: { src: 'tree-classic', small: 'tree-classic-1x' },
  tall: { src: 'tree-tall', small: 'tree-tall-1x' },
  snow: { src: 'tree-snow', small: 'tree-snow-1x' },
};
function treeStyle() {
  const s = treeRow && treeRow.tree_style;
  return s && TREE_ART[s] ? s : 'fir';
}
function applyTreeArt() {
  const img = document.getElementById('tree-img');
  if (!img) return;
  const style = treeStyle();
  const art = TREE_ART[style];
  const useV1 = style === 'fir' && !hasV2();
  const src = useV1 ? art.v1 : art.src;
  const small = useV1 ? art.v1small : art.small;
  img.src = './img/' + src + '.webp';
  img.srcset = './img/' + small + '.webp 236w, ./img/' + src + '.webp 430w';
  img.dataset.style = style;
  // If a design's own art is missing, fall back to the bare fir instead of
  // leaving an empty canvas behind the loading cover.
  img.onerror = () => {
    if (img.dataset.fallback === '1') return;
    img.dataset.fallback = '1';
    img.removeAttribute('srcset');
    img.src = './img/tree-bare.webp';
  };
  // How far to nudge the canvas so the tree sits centred in the app view. The
  // numbers come from each design's own silhouette: its foliage runs from the
  // top of the canvas to about 79% of it, so the visible tree sits high.
  const scene = document.getElementById('scene');
  if (scene) scene.style.setProperty('--tree-shift', style === 'fir' ? '0%' : '8%');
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

// One table per design. The fir's table was placed by hand against its own
// silhouette; the three newer designs have theirs computed from their own
// alpha mask, so an ornament always lands on a branch instead of in the air.
// The radius stays a function of the count alone, so the same count reads the
// same size on every tree and only the hanging positions differ.
const LAYOUTS_BY_STYLE = {
  classic: [
    [26.0,[[0.5163,0.4441]]],
    [24.0,[[0.2628,0.7422],[0.7395,0.7422]]],
    [24.0,[[0.4582,0.4441],[0.2628,0.7422],[0.7395,0.7422]]],
    [24.0,[[0.4545,0.3443],[0.2535,0.5425],[0.7442,0.5425],[0.5774,0.7422]]],
    [24.0,[[0.4718,0.2936],[0.5743,0.4441],[0.2326,0.5931],[0.7628,0.5931],[0.4249,0.7422]]],
    [20.25,[[0.4409,0.2638],[0.5264,0.383],[0.417,0.5037],[0.2006,0.623],[0.7808,0.623],[0.5802,0.7422]]],
    [24.0,[[0.4437,0.2638],[0.5236,0.383],[0.2791,0.5037],[0.693,0.5037],[0.2093,0.623],[0.7721,0.623],[0.4249,0.7422]]],
    [22.59,[[0.4427,0.2638],[0.5247,0.383],[0.2758,0.5037],[0.6963,0.5037],[0.206,0.623],[0.7754,0.623],[0.2595,0.7422],[0.7428,0.7422]]],
    [21.69,[[0.442,0.2638],[0.3249,0.383],[0.6286,0.383],[0.2737,0.5037],[0.6984,0.5037],[0.2039,0.623],[0.7775,0.623],[0.2574,0.7422],[0.7449,0.7422]]],
    [20.25,[[0.3797,0.2638],[0.5599,0.2638],[0.3215,0.383],[0.632,0.383],[0.2703,0.5037],[0.7017,0.5037],[0.2006,0.623],[0.7808,0.623],[0.2541,0.7422],[0.7483,0.7422]]],
    [20.25,[[0.3797,0.2638],[0.5599,0.2638],[0.3215,0.383],[0.632,0.383],[0.2703,0.5037],[0.7017,0.5037],[0.2006,0.623],[0.4907,0.623],[0.7808,0.623],[0.2541,0.7422],[0.7483,0.7422]]],
    [20.25,[[0.3797,0.2638],[0.5599,0.2638],[0.3215,0.383],[0.632,0.383],[0.2703,0.5037],[0.486,0.5037],[0.7017,0.5037],[0.2006,0.623],[0.4907,0.623],[0.7808,0.623],[0.2541,0.7422],[0.7483,0.7422]]],
    [20.25,[[0.3797,0.2638],[0.5599,0.2638],[0.3215,0.383],[0.632,0.383],[0.2703,0.5037],[0.486,0.5037],[0.7017,0.5037],[0.2006,0.623],[0.4907,0.623],[0.7808,0.623],[0.2541,0.7422],[0.5012,0.7422],[0.7483,0.7422]]],
    [20.03,[[0.3791,0.2638],[0.5604,0.2638],[0.321,0.383],[0.4767,0.383],[0.6325,0.383],[0.2698,0.5037],[0.486,0.5037],[0.7023,0.5037],[0.2001,0.623],[0.4907,0.623],[0.7813,0.623],[0.2536,0.7422],[0.5012,0.7422],[0.7488,0.7422]]],
    [16.87,[[0.3718,0.2638],[0.4698,0.2638],[0.5677,0.2638],[0.3137,0.383],[0.4767,0.383],[0.6398,0.383],[0.2625,0.5037],[0.486,0.5037],[0.7096,0.5037],[0.1927,0.623],[0.4907,0.623],[0.7887,0.623],[0.2462,0.7422],[0.5012,0.7422],[0.7561,0.7422]]],
    [16.87,[[0.3718,0.2638],[0.4698,0.2638],[0.5677,0.2638],[0.3137,0.383],[0.4767,0.383],[0.6398,0.383],[0.2625,0.5037],[0.486,0.5037],[0.7096,0.5037],[0.1927,0.623],[0.3914,0.623],[0.59,0.623],[0.7887,0.623],[0.2462,0.7422],[0.5012,0.7422],[0.7561,0.7422]]],
    [14.46,[[0.3662,0.2638],[0.4698,0.2638],[0.5733,0.2638],[0.308,0.383],[0.4767,0.383],[0.6454,0.383],[0.2569,0.5037],[0.4097,0.5037],[0.5624,0.5037],[0.7152,0.5037],[0.1871,0.623],[0.3895,0.623],[0.5919,0.623],[0.7943,0.623],[0.2406,0.7422],[0.5012,0.7422],[0.7617,0.7422]]],
    [14.46,[[0.3662,0.2638],[0.4698,0.2638],[0.5733,0.2638],[0.308,0.383],[0.4767,0.383],[0.6454,0.383],[0.2569,0.5037],[0.4097,0.5037],[0.5624,0.5037],[0.7152,0.5037],[0.1871,0.623],[0.3895,0.623],[0.5919,0.623],[0.7943,0.623],[0.2406,0.7422],[0.4143,0.7422],[0.588,0.7422],[0.7617,0.7422]]],
    [14.46,[[0.3662,0.2638],[0.4698,0.2638],[0.5733,0.2638],[0.308,0.383],[0.4205,0.383],[0.533,0.383],[0.6454,0.383],[0.2569,0.5037],[0.4097,0.5037],[0.5624,0.5037],[0.7152,0.5037],[0.1871,0.623],[0.3895,0.623],[0.5919,0.623],[0.7943,0.623],[0.2406,0.7422],[0.4143,0.7422],[0.588,0.7422],[0.7617,0.7422]]],
    [14.46,[[0.3662,0.2638],[0.4698,0.2638],[0.5733,0.2638],[0.308,0.383],[0.4205,0.383],[0.533,0.383],[0.6454,0.383],[0.2569,0.5037],[0.4097,0.5037],[0.5624,0.5037],[0.7152,0.5037],[0.1871,0.623],[0.3389,0.623],[0.4907,0.623],[0.6425,0.623],[0.7943,0.623],[0.2406,0.7422],[0.4143,0.7422],[0.588,0.7422],[0.7617,0.7422]]],
    [11.11,[[0.4654,0.1446],[0.537,0.1446],[0.3584,0.2638],[0.4698,0.2638],[0.5811,0.2638],[0.3003,0.383],[0.4179,0.383],[0.5356,0.383],[0.6532,0.383],[0.2491,0.5037],[0.4071,0.5037],[0.565,0.5037],[0.723,0.5037],[0.1793,0.623],[0.3869,0.623],[0.5945,0.623],[0.8021,0.623],[0.2328,0.7422],[0.4117,0.7422],[0.5906,0.7422],[0.7695,0.7422]]],
    [11.11,[[0.4654,0.1446],[0.537,0.1446],[0.3584,0.2638],[0.4326,0.2638],[0.5069,0.2638],[0.5811,0.2638],[0.3003,0.383],[0.4179,0.383],[0.5356,0.383],[0.6532,0.383],[0.2491,0.5037],[0.4071,0.5037],[0.565,0.5037],[0.723,0.5037],[0.1793,0.623],[0.3869,0.623],[0.5945,0.623],[0.8021,0.623],[0.2328,0.7422],[0.4117,0.7422],[0.5906,0.7422],[0.7695,0.7422]]],
    [11.11,[[0.4654,0.1446],[0.537,0.1446],[0.3584,0.2638],[0.4326,0.2638],[0.5069,0.2638],[0.5811,0.2638],[0.3003,0.383],[0.4179,0.383],[0.5356,0.383],[0.6532,0.383],[0.2491,0.5037],[0.4071,0.5037],[0.565,0.5037],[0.723,0.5037],[0.1793,0.623],[0.335,0.623],[0.4907,0.623],[0.6464,0.623],[0.8021,0.623],[0.2328,0.7422],[0.4117,0.7422],[0.5906,0.7422],[0.7695,0.7422]]],
    [11.11,[[0.4654,0.1446],[0.537,0.1446],[0.3584,0.2638],[0.4326,0.2638],[0.5069,0.2638],[0.5811,0.2638],[0.3003,0.383],[0.4179,0.383],[0.5356,0.383],[0.6532,0.383],[0.2491,0.5037],[0.4071,0.5037],[0.565,0.5037],[0.723,0.5037],[0.1793,0.623],[0.335,0.623],[0.4907,0.623],[0.6464,0.623],[0.8021,0.623],[0.2328,0.7422],[0.367,0.7422],[0.5012,0.7422],[0.6353,0.7422],[0.7695,0.7422]]],
  ],
  tall: [
    [26.0,[[0.5035,0.4441]]],
    [24.0,[[0.3256,0.7422],[0.6767,0.7422]]],
    [24.0,[[0.4771,0.4441],[0.3256,0.7422],[0.6767,0.7422]]],
    [24.0,[[0.3837,0.544],[0.5628,0.544],[0.3256,0.7422],[0.6767,0.7422]]],
    [24.0,[[0.4209,0.4441],[0.586,0.4441],[0.4804,0.5931],[0.3256,0.7422],[0.6767,0.7422]]],
    [20.25,[[0.488,0.3845],[0.5417,0.5037],[0.3331,0.623],[0.6599,0.623],[0.3169,0.7422],[0.6855,0.7422]]],
    [24.0,[[0.4465,0.3845],[0.5767,0.3845],[0.4727,0.5037],[0.3419,0.623],[0.6512,0.623],[0.3256,0.7422],[0.6767,0.7422]]],
    [22.59,[[0.4432,0.3845],[0.58,0.3845],[0.399,0.5037],[0.6126,0.5037],[0.3386,0.623],[0.6544,0.623],[0.3223,0.7422],[0.68,0.7422]]],
    [21.69,[[0.4411,0.3845],[0.5821,0.3845],[0.397,0.5037],[0.6147,0.5037],[0.3365,0.623],[0.6565,0.623],[0.3202,0.7422],[0.5012,0.7422],[0.6821,0.7422]]],
    [20.25,[[0.4378,0.3845],[0.5855,0.3845],[0.3936,0.5037],[0.618,0.5037],[0.3331,0.623],[0.4965,0.623],[0.6599,0.623],[0.3169,0.7422],[0.5012,0.7422],[0.6855,0.7422]]],
    [20.25,[[0.4378,0.3845],[0.5855,0.3845],[0.3936,0.5037],[0.5058,0.5037],[0.618,0.5037],[0.3331,0.623],[0.4965,0.623],[0.6599,0.623],[0.3169,0.7422],[0.5012,0.7422],[0.6855,0.7422]]],
    [20.25,[[0.4378,0.3845],[0.5855,0.3845],[0.3936,0.5037],[0.5058,0.5037],[0.618,0.5037],[0.3331,0.623],[0.4421,0.623],[0.551,0.623],[0.6599,0.623],[0.3169,0.7422],[0.5012,0.7422],[0.6855,0.7422]]],
    [20.25,[[0.4378,0.3845],[0.5855,0.3845],[0.3936,0.5037],[0.5058,0.5037],[0.618,0.5037],[0.3331,0.623],[0.4421,0.623],[0.551,0.623],[0.6599,0.623],[0.3169,0.7422],[0.4397,0.7422],[0.5626,0.7422],[0.6855,0.7422]]],
    [18.14,[[0.4329,0.3845],[0.5904,0.3845],[0.3887,0.5037],[0.5058,0.5037],[0.6229,0.5037],[0.3282,0.623],[0.4404,0.623],[0.5526,0.623],[0.6648,0.623],[0.312,0.7422],[0.4066,0.7422],[0.5012,0.7422],[0.5958,0.7422],[0.6904,0.7422]]],
    [16.49,[[0.4291,0.3845],[0.5942,0.3845],[0.3849,0.5037],[0.5058,0.5037],[0.6268,0.5037],[0.3244,0.623],[0.4105,0.623],[0.4965,0.623],[0.5826,0.623],[0.6686,0.623],[0.3081,0.7422],[0.4046,0.7422],[0.5012,0.7422],[0.5977,0.7422],[0.6942,0.7422]]],
    [16.03,[[0.428,0.3845],[0.5116,0.3845],[0.5953,0.3845],[0.3838,0.5037],[0.5058,0.5037],[0.6278,0.5037],[0.3233,0.623],[0.4099,0.623],[0.4965,0.623],[0.5831,0.623],[0.6697,0.623],[0.3071,0.7422],[0.4041,0.7422],[0.5012,0.7422],[0.5982,0.7422],[0.6953,0.7422]]],
    [14.46,[[0.4667,0.2653],[0.4243,0.3845],[0.5116,0.3845],[0.5989,0.3845],[0.3801,0.5037],[0.4639,0.5037],[0.5477,0.5037],[0.6315,0.5037],[0.3197,0.623],[0.4376,0.623],[0.5555,0.623],[0.6733,0.623],[0.3034,0.7422],[0.4023,0.7422],[0.5012,0.7422],[0.6,0.7422],[0.6989,0.7422]]],
    [14.46,[[0.4667,0.2653],[0.4243,0.3845],[0.5116,0.3845],[0.5989,0.3845],[0.3801,0.5037],[0.4639,0.5037],[0.5477,0.5037],[0.6315,0.5037],[0.3197,0.623],[0.4081,0.623],[0.4965,0.623],[0.5849,0.623],[0.6733,0.623],[0.3034,0.7422],[0.4023,0.7422],[0.5012,0.7422],[0.6,0.7422],[0.6989,0.7422]]],
    [14.46,[[0.4667,0.2653],[0.4243,0.3845],[0.5116,0.3845],[0.5989,0.3845],[0.3801,0.5037],[0.4639,0.5037],[0.5477,0.5037],[0.6315,0.5037],[0.3197,0.623],[0.4081,0.623],[0.4965,0.623],[0.5849,0.623],[0.6733,0.623],[0.3034,0.7422],[0.3825,0.7422],[0.4616,0.7422],[0.5407,0.7422],[0.6198,0.7422],[0.6989,0.7422]]],
    [13.91,[[0.4416,0.2653],[0.5142,0.2653],[0.423,0.3845],[0.5116,0.3845],[0.6002,0.3845],[0.3789,0.5037],[0.4635,0.5037],[0.5481,0.5037],[0.6328,0.5037],[0.3184,0.623],[0.4074,0.623],[0.4965,0.623],[0.5856,0.623],[0.6746,0.623],[0.3021,0.7422],[0.3817,0.7422],[0.4614,0.7422],[0.541,0.7422],[0.6206,0.7422],[0.7002,0.7422]]],
    [11.11,[[0.4351,0.2653],[0.5207,0.2653],[0.4165,0.3845],[0.4799,0.3845],[0.5433,0.3845],[0.6067,0.3845],[0.3723,0.5037],[0.4391,0.5037],[0.5058,0.5037],[0.5725,0.5037],[0.6393,0.5037],[0.3119,0.623],[0.4042,0.623],[0.4965,0.623],[0.5888,0.623],[0.6811,0.623],[0.2956,0.7422],[0.3984,0.7422],[0.5012,0.7422],[0.6039,0.7422],[0.7067,0.7422]]],
    [11.11,[[0.4351,0.2653],[0.5207,0.2653],[0.4165,0.3845],[0.4799,0.3845],[0.5433,0.3845],[0.6067,0.3845],[0.3723,0.5037],[0.4391,0.5037],[0.5058,0.5037],[0.5725,0.5037],[0.6393,0.5037],[0.3119,0.623],[0.4042,0.623],[0.4965,0.623],[0.5888,0.623],[0.6811,0.623],[0.2956,0.7422],[0.3778,0.7422],[0.4601,0.7422],[0.5423,0.7422],[0.6245,0.7422],[0.7067,0.7422]]],
    [11.11,[[0.4351,0.2653],[0.5207,0.2653],[0.4165,0.3845],[0.4799,0.3845],[0.5433,0.3845],[0.6067,0.3845],[0.3723,0.5037],[0.4391,0.5037],[0.5058,0.5037],[0.5725,0.5037],[0.6393,0.5037],[0.3119,0.623],[0.3857,0.623],[0.4596,0.623],[0.5334,0.623],[0.6073,0.623],[0.6811,0.623],[0.2956,0.7422],[0.3778,0.7422],[0.4601,0.7422],[0.5423,0.7422],[0.6245,0.7422],[0.7067,0.7422]]],
    [11.11,[[0.4351,0.2653],[0.5207,0.2653],[0.4165,0.3845],[0.4799,0.3845],[0.5433,0.3845],[0.6067,0.3845],[0.3723,0.5037],[0.4391,0.5037],[0.5058,0.5037],[0.5725,0.5037],[0.6393,0.5037],[0.3119,0.623],[0.3857,0.623],[0.4596,0.623],[0.5334,0.623],[0.6073,0.623],[0.6811,0.623],[0.2956,0.7422],[0.3641,0.7422],[0.4326,0.7422],[0.5012,0.7422],[0.5697,0.7422],[0.6382,0.7422],[0.7067,0.7422]]],
  ],
  snow: [
    [26.0,[[0.5314,0.4426]]],
    [24.0,[[0.3023,0.7422],[0.7558,0.7422]]],
    [24.0,[[0.4819,0.4426],[0.3023,0.7422],[0.7558,0.7422]]],
    [24.0,[[0.475,0.3428],[0.2581,0.5425],[0.693,0.5425],[0.6016,0.7422]]],
    [24.0,[[0.4537,0.2936],[0.5809,0.4426],[0.2837,0.5917],[0.7326,0.5917],[0.4565,0.7422]]],
    [20.25,[[0.4757,0.2638],[0.5189,0.383],[0.4107,0.5022],[0.4805,0.623],[0.2936,0.7422],[0.7645,0.7422]]],
    [24.0,[[0.4785,0.2638],[0.5161,0.383],[0.2791,0.5022],[0.6744,0.5022],[0.3735,0.623],[0.3023,0.7422],[0.7558,0.7422]]],
    [22.59,[[0.4774,0.2638],[0.3456,0.383],[0.6056,0.383],[0.2758,0.5022],[0.6777,0.5022],[0.4787,0.623],[0.299,0.7422],[0.7591,0.7422]]],
    [21.69,[[0.4767,0.2638],[0.3435,0.383],[0.6077,0.383],[0.2737,0.5022],[0.6798,0.5022],[0.2574,0.623],[0.5937,0.623],[0.297,0.7422],[0.7612,0.7422]]],
    [20.25,[[0.4215,0.2638],[0.5808,0.2638],[0.3401,0.383],[0.611,0.383],[0.2703,0.5022],[0.6831,0.5022],[0.2541,0.623],[0.5971,0.623],[0.2936,0.7422],[0.7645,0.7422]]],
    [20.25,[[0.4215,0.2638],[0.5808,0.2638],[0.3401,0.383],[0.611,0.383],[0.2703,0.5022],[0.6831,0.5022],[0.2541,0.623],[0.5971,0.623],[0.2936,0.7422],[0.5291,0.7422],[0.7645,0.7422]]],
    [20.25,[[0.4215,0.2638],[0.5808,0.2638],[0.3401,0.383],[0.611,0.383],[0.2703,0.5022],[0.4767,0.5022],[0.6831,0.5022],[0.2541,0.623],[0.5971,0.623],[0.2936,0.7422],[0.5291,0.7422],[0.7645,0.7422]]],
    [20.25,[[0.4215,0.2638],[0.5808,0.2638],[0.3401,0.383],[0.611,0.383],[0.2703,0.5022],[0.4767,0.5022],[0.6831,0.5022],[0.2541,0.623],[0.4256,0.623],[0.5971,0.623],[0.2936,0.7422],[0.5291,0.7422],[0.7645,0.7422]]],
    [20.03,[[0.421,0.2638],[0.5813,0.2638],[0.3396,0.383],[0.4756,0.383],[0.6116,0.383],[0.2698,0.5022],[0.4767,0.5022],[0.6837,0.5022],[0.2536,0.623],[0.4256,0.623],[0.5976,0.623],[0.2931,0.7422],[0.5291,0.7422],[0.765,0.7422]]],
    [16.87,[[0.4137,0.2638],[0.5887,0.2638],[0.3323,0.383],[0.4756,0.383],[0.6189,0.383],[0.2625,0.5022],[0.4767,0.5022],[0.691,0.5022],[0.2462,0.623],[0.4256,0.623],[0.605,0.623],[0.2857,0.7422],[0.448,0.7422],[0.6102,0.7422],[0.7724,0.7422]]],
    [16.87,[[0.4137,0.2638],[0.5887,0.2638],[0.3323,0.383],[0.4756,0.383],[0.6189,0.383],[0.2625,0.5022],[0.4053,0.5022],[0.5482,0.5022],[0.691,0.5022],[0.2462,0.623],[0.4256,0.623],[0.605,0.623],[0.2857,0.7422],[0.448,0.7422],[0.6102,0.7422],[0.7724,0.7422]]],
    [14.46,[[0.408,0.2638],[0.5012,0.2638],[0.5943,0.2638],[0.3267,0.383],[0.4756,0.383],[0.6245,0.383],[0.2569,0.5022],[0.4035,0.5022],[0.55,0.5022],[0.6966,0.5022],[0.2406,0.623],[0.4256,0.623],[0.6106,0.623],[0.2801,0.7422],[0.4461,0.7422],[0.612,0.7422],[0.778,0.7422]]],
    [14.46,[[0.408,0.2638],[0.5012,0.2638],[0.5943,0.2638],[0.3267,0.383],[0.4756,0.383],[0.6245,0.383],[0.2569,0.5022],[0.4035,0.5022],[0.55,0.5022],[0.6966,0.5022],[0.2406,0.623],[0.3639,0.623],[0.4872,0.623],[0.6106,0.623],[0.2801,0.7422],[0.4461,0.7422],[0.612,0.7422],[0.778,0.7422]]],
    [14.46,[[0.408,0.2638],[0.5012,0.2638],[0.5943,0.2638],[0.3267,0.383],[0.4259,0.383],[0.5252,0.383],[0.6245,0.383],[0.2569,0.5022],[0.4035,0.5022],[0.55,0.5022],[0.6966,0.5022],[0.2406,0.623],[0.3639,0.623],[0.4872,0.623],[0.6106,0.623],[0.2801,0.7422],[0.4461,0.7422],[0.612,0.7422],[0.778,0.7422]]],
    [14.46,[[0.408,0.2638],[0.5012,0.2638],[0.5943,0.2638],[0.3267,0.383],[0.4259,0.383],[0.5252,0.383],[0.6245,0.383],[0.2569,0.5022],[0.4035,0.5022],[0.55,0.5022],[0.6966,0.5022],[0.2406,0.623],[0.3639,0.623],[0.4872,0.623],[0.6106,0.623],[0.2801,0.7422],[0.4046,0.7422],[0.5291,0.7422],[0.6535,0.7422],[0.778,0.7422]]],
    [11.11,[[0.5027,0.1431],[0.4003,0.2638],[0.4675,0.2638],[0.5348,0.2638],[0.6021,0.2638],[0.3189,0.383],[0.4233,0.383],[0.5278,0.383],[0.6323,0.383],[0.2491,0.5022],[0.4009,0.5022],[0.5526,0.5022],[0.7044,0.5022],[0.2328,0.623],[0.3613,0.623],[0.4898,0.623],[0.6183,0.623],[0.2723,0.7422],[0.4435,0.7422],[0.6146,0.7422],[0.7858,0.7422]]],
    [11.11,[[0.5027,0.1431],[0.4003,0.2638],[0.4675,0.2638],[0.5348,0.2638],[0.6021,0.2638],[0.3189,0.383],[0.4233,0.383],[0.5278,0.383],[0.6323,0.383],[0.2491,0.5022],[0.4009,0.5022],[0.5526,0.5022],[0.7044,0.5022],[0.2328,0.623],[0.3613,0.623],[0.4898,0.623],[0.6183,0.623],[0.2723,0.7422],[0.4007,0.7422],[0.5291,0.7422],[0.6574,0.7422],[0.7858,0.7422]]],
    [11.11,[[0.5027,0.1431],[0.4003,0.2638],[0.4675,0.2638],[0.5348,0.2638],[0.6021,0.2638],[0.3189,0.383],[0.4233,0.383],[0.5278,0.383],[0.6323,0.383],[0.2491,0.5022],[0.3629,0.5022],[0.4767,0.5022],[0.5906,0.5022],[0.7044,0.5022],[0.2328,0.623],[0.3613,0.623],[0.4898,0.623],[0.6183,0.623],[0.2723,0.7422],[0.4007,0.7422],[0.5291,0.7422],[0.6574,0.7422],[0.7858,0.7422]]],
    [11.11,[[0.5027,0.1431],[0.4003,0.2638],[0.4675,0.2638],[0.5348,0.2638],[0.6021,0.2638],[0.3189,0.383],[0.4233,0.383],[0.5278,0.383],[0.6323,0.383],[0.2491,0.5022],[0.3629,0.5022],[0.4767,0.5022],[0.5906,0.5022],[0.7044,0.5022],[0.2328,0.623],[0.3292,0.623],[0.4256,0.623],[0.522,0.623],[0.6183,0.623],[0.2723,0.7422],[0.4007,0.7422],[0.5291,0.7422],[0.6574,0.7422],[0.7858,0.7422]]],
  ],
};

// Ornament height as a fraction of the scene, from the layout's pixel radius.
function layoutFor(count, style) {
  const table = LAYOUTS_BY_STYLE[style] || LAYOUTS;
  const L = table[Math.min(count, table.length) - 1];
  if (!L) return null;
  const h = (2 * L[0]) / IMG_H;
  return { h: h, points: L[1] };
}

// -------------------------------------------------------------- owner card
// The name and the photo of whoever owns this tree, and nothing else. The row
// comes from a database function that returns exactly those two fields for one
// slug, so a visitor cannot read a wider profile through this card.
async function loadOwnerCard() {
  const btn = document.getElementById('owner-btn');
  if (!btn) return;
  // Nothing new appears before he taps تحديث, this card included.
  if (appliedV() < CONTENT_V) return;
  try {
    const res = await fetch(SUPABASE_URL + '/rest/v1/rpc/tree_owner_card', {
      method: 'POST',
      headers: Object.assign({ 'Content-Type': 'application/json' }, headers()),
      body: JSON.stringify({ p_slug: SLUG }),
    });
    if (!res.ok) return;
    const rows = await res.json();
    const row = Array.isArray(rows) ? rows[0] : null;
    if (!row) return;
    const name = String(row.display_name || '').trim();
    const avatar = String(row.avatar_url || '').trim();
    if (!name && !avatar) return;
    const letter = name ? name.charAt(0).toUpperCase() : '؟';
    const small = document.getElementById('owner-avatar');
    const smallLetter = document.getElementById('owner-initial');
    const big = document.getElementById('card-avatar');
    const bigLetter = document.getElementById('card-initial');
    if (avatar) {
      small.src = avatar; small.style.display = 'block'; smallLetter.style.display = 'none';
      big.src = avatar; big.style.display = 'block'; bigLetter.style.display = 'none';
    } else {
      small.style.display = 'none'; smallLetter.textContent = letter; smallLetter.style.display = 'grid';
      big.style.display = 'none'; bigLetter.textContent = letter; bigLetter.style.display = 'grid';
    }
    document.getElementById('card-name').textContent = name;
    btn.style.display = 'flex';
  } catch (e) {}
}

function wireOwnerCard() {
  const btn = document.getElementById('owner-btn');
  const card = document.getElementById('owner-card');
  const close = document.getElementById('owner-card-close');
  if (!btn || !card) return;
  btn.onclick = () => card.classList.add('open');
  if (close) close.onclick = () => card.classList.remove('open');
  // Tapping the dimmed area closes it; tapping inside the card does not.
  card.onclick = (e) => { if (e.target === card) card.classList.remove('open'); };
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
// The eight drawn toppers come first, then every ornament in the catalog can
// sit on the apex too: a visitor who wants the gift box or the house up there
// is not a special case. Anything unknown leaves the tree bare rather than
// showing a broken image.
const ORN_KEYS = new Set([...CATALOG_V1, ...CATALOG_V2].map((c) => c[0]));
function applyTopper(topperKey) {
  const img = document.getElementById('topper-img');
  if (!img) return;
  const file = TOPPER_IMG[topperKey];
  const isOrn = !file && ORN_KEYS.has(topperKey);
  if (!file && !isOrn) { img.classList.remove('on'); img.removeAttribute('src'); return; }
  img.onerror = () => img.classList.remove('on');
  img.onload = () => img.classList.add('on');
  img.src = file ? './topper/' + file + '.png' : './orn/' + artFor(topperKey) + '.webp';
  img.alt = '';
}

// Waits for the design image itself, not only for its row: the ornaments are
// placed against that design's own silhouette, so revealing on the row alone
// would show ornaments hanging in the air before their tree.
function treeArtReady() {
  const img = document.getElementById('tree-img');
  if (!img || !img.getAttribute('src')) return Promise.resolve();
  if (img.complete && img.naturalWidth > 0) return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => resolve();
    img.addEventListener('load', done, { once: true });
    img.addEventListener('error', done, { once: true });
    setTimeout(done, 4000);
  });
}

function revealTree() {
  const cover = document.getElementById('tree-loading');
  if (!cover) return;
  cover.classList.add('done');
  setTimeout(() => { if (cover.parentNode) cover.remove(); }, 400);
}

async function loadTree() {
  const rows = await getJSON(SUPABASE_URL + '/rest/v1/christmas_trees?slug=eq.' + encodeURIComponent(SLUG) + '&select=id,slug,title,topper,owner_id,tree_style');
  treeRow = rows[0];
  if (!treeRow) {
    document.getElementById('title').textContent = 'الشجرة مش موجودة';
    revealTree();
    return;
  }
  document.getElementById('title').textContent = treeRow.title || 'شجرة';
  applyTreeArt();
  applyTopper(treeRow.topper);
  await loadDecorations();
  await treeArtReady();
  revealTree();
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
  openRequestedOrnament();
  document.getElementById('count').textContent = rows.length ? arNum(rows.length) + ' زينة' : 'لسه مفيش زينة';
}

// A tapped notification names a slot: open that ornament's message once the
// tree has loaded, instead of leaving him on a list.
let requestedOrnOpened = false;
function openRequestedOrnament() {
  if (requestedOrnOpened) return;
  const slot = new URLSearchParams(location.search).get('orn');
  if (!slot) { requestedOrnOpened = true; return; }
  const deco = decorations.find((d) => String(d.slot) === String(slot));
  if (!deco) return;
  requestedOrnOpened = true;
  // The ornament the notification named comes before anything else on screen:
  // an update card that happens to be open must not swallow it.
  const card = document.getElementById('pack');
  if (card) card.classList.remove('open');
  openSheet(deco);
}

function render() {
  const layer = document.getElementById('orn-layer');
  layer.textContent = '';
  const ordered = [...decorations].sort((a, b) => (a.slot || 0) - (b.slot || 0));
  const layout = layoutFor(ordered.length, treeStyle());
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
      reportEvent('switch-shown', JSON.stringify({ hasToken: !!VIEWER_TOKEN, isPublic: g.is_public === true }));
      toggle.checked = g.is_public === true;
      toggle.disabled = false;
      row.onapply = async (want) => {
        toggle.disabled = true;
        if (note) note.textContent = '';
        // Every attempt leaves a record: which way he wanted it, whether the page
        // had a token at all, the status of each try and what the row said after.
        // One tap in the app then tells us exactly where it stopped.
        const trace = { want: want, hasToken: !!VIEWER_TOKEN, owner: isOwner, embed: !!EMBED, first: null, retry: null, ok: false };
        try {
          if (EMBED) {
            const res = await publishViaApp(g.id, want);
            trace.app = res;
            if (!res || !res.ok) {
              trace.first = res ? ('app ' + (res.note || 'failed')) : 'app timeout';
              throw new Error('app');
            }
            trace.ok = true;
            reportEvent('switch', JSON.stringify(trace));
            await loadDecorations();
            openSheet(deco);
            return;
          }
          if (!VIEWER_TOKEN || tokenExpiresWithin(VIEWER_TOKEN, 120)) {
            trace.asked = await askForToken(3000);
            trace.fresh = !!VIEWER_TOKEN && !tokenExpiresWithin(VIEWER_TOKEN, 120);
          }
          const res = await fetch(SUPABASE_URL + '/rest/v1/tree_greetings?id=eq.' + encodeURIComponent(g.id), {
            method: 'PATCH',
            headers: { ...headers(), 'Content-Type': 'application/json', Prefer: 'return=representation' },
            body: JSON.stringify({ is_public: want }),
          });
          if (!res.ok) { trace.first = 'patch ' + res.status; throw new Error('patch ' + res.status); }
          // The rows that come back are the proof. A filtered write that matched
          // nothing answers without an error, so exactly one changed row saying
          // what we asked for is the only thing counted as success.
          const changed = await res.json().catch(() => null);
          if (!Array.isArray(changed) || changed.length !== 1 || changed[0].is_public !== want) {
            trace.first = Array.isArray(changed) && changed.length === 0 ? 'no_row' : 'readback ' + JSON.stringify(changed);
            throw new Error('unchanged');
          }
          trace.ok = true;
          reportEvent('switch', JSON.stringify(trace));
          await loadDecorations();
          openSheet(deco);
          return;
        } catch (e) {
          if (!trace.first) trace.first = String(e && e.message ? e.message : e);
          // The session behind this page may be stale. Only the app can refresh
          // it, so ask, wait a moment, and try the write once more.
          notifyParent({ type: 'cn2:needToken' });
          await new Promise((r) => setTimeout(r, 2000));
          try {
            const res2 = await fetch(SUPABASE_URL + '/rest/v1/tree_greetings?id=eq.' + encodeURIComponent(g.id), {
              method: 'PATCH',
              headers: { ...headers(), 'Content-Type': 'application/json', Prefer: 'return=representation' },
              body: JSON.stringify({ is_public: want }),
            });
            if (!res2.ok) { trace.retry = 'patch ' + res2.status; throw new Error('patch ' + res2.status); }
            const changed2 = await res2.json().catch(() => null);
            if (!Array.isArray(changed2) || changed2.length !== 1 || changed2[0].is_public !== want) {
              trace.retry = Array.isArray(changed2) && changed2.length === 0 ? 'no_row' : 'readback ' + JSON.stringify(changed2);
              throw new Error('unchanged');
            }
            trace.ok = true;
            reportEvent('switch', JSON.stringify(trace));
            await loadDecorations();
            openSheet(deco);
            return;
          } catch (e2) {
            if (!trace.retry) trace.retry = String(e2 && e2.message ? e2.message : e2);
            reportEvent('switch', JSON.stringify(trace));
            /* fall through to the message */
          }
          toggle.checked = !want;
          if (note) {
            note.textContent = (!VIEWER_TOKEN || tokenExpiresWithin(VIEWER_TOKEN, 0))
              ? 'جلستك في التطبيق انتهت. اقفل التطبيق وافتحه وجرب تاني.'
              : 'مش قادر أغيّرها دلوقتي. جرّب تقفل التطبيق وتفتحه.';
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
// In the app, the publish switch is the app's job. The page asks and waits for
// the answer; it never holds a token, so a stale one cannot break it.
let publishWaiter = null;
window.cn2PublishResult = (id, want, ok, note) => {
  if (publishWaiter) { const w = publishWaiter; publishWaiter = null; w({ id: id, want: want, ok: !!ok, note: note || '' }); }
};
function publishViaApp(greetingId, want) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (v) => { if (!settled) { settled = true; publishWaiter = null; resolve(v); } };
    publishWaiter = finish;
    // No bridge (someone opened the app view in a browser): fail at once
    // instead of leaving the switch spinning for ten seconds.
    if (!window.Cn2Channel || !window.Cn2Channel.postMessage) { finish(null); return; }
    notifyParent({ type: 'cn2:setPublic', greetingId: greetingId, want: want });
    setTimeout(() => finish(null), 10000);
  });
}

// The page cannot refresh a Supabase session by itself, so it asks the app at
// the moment it needs one instead of hoping a token was pushed at the right
// time. Waiting for the token to CHANGE is the point: a push of the same stale
// token is not a refresh.
function tokenExpiresWithin(token, seconds) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const claims = JSON.parse(decodeURIComponent(escape(atob(payload))));
    if (!claims || !claims.exp) return false;
    return claims.exp * 1000 - Date.now() < seconds * 1000;
  } catch (e) {
    return true;
  }
}

async function askForToken(waitMs) {
  const before = VIEWER_TOKEN;
  notifyParent({ type: 'cn2:needToken' });
  const deadline = Date.now() + waitMs;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 150));
    if (VIEWER_TOKEN && VIEWER_TOKEN !== before) return true;
  }
  return false;
}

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
  // The app view removes the add form and the chip row lives inside it, so
  // there is nothing to build there. Returning is the whole point: this used to
  // throw here, which killed the rest of the boot sequence and left the app view
  // with no ornaments, no share button and no update card.
  if (!chips) return;
  // Rebuilt, never appended to: this runs again after a content update is
  // applied, and appending is what put every ornament in the list twice.
  chips.replaceChildren();
  const seen = new Set();
  const list = catalog();
  if (list.length && !list.some(([key]) => key === picked)) picked = list[0][0];
  for (const [key, label] of list) {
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
  const wantsOrnament = !!new URLSearchParams(location.search).get('orn');
  if (newerContent() && seen < CONTENT_V && !anyPanelOpen() && !wantsOrnament) {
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
    // The app draws its own circle for the owner's own face, in the same
    // corner, so the page's copy is removed rather than drawn underneath it.
    const ownerBtn = document.getElementById('owner-btn');
    if (ownerBtn) ownerBtn.remove();
    const ownerCard = document.getElementById('owner-card');
    if (ownerCard) ownerCard.remove();
    // Nothing but the tree inside the app: no credit, no marker.
    const credit = document.querySelector('#bottom .credit');
    if (credit) credit.remove();
    const form = document.getElementById('form');
    if (form) form.remove();
    const bottom = document.getElementById('bottom');
    if (bottom) bottom.remove();
  }
  // Each step stands on its own: one that fails must not take the ornaments,
  // the share button and the update card down with it.
  loadActiveCatalog().finally(() => { try { buildChips(); } catch (e) {} });
  applyTreeArt();
  snow();
  // The tree itself comes first: the wiring below belongs to the add form, and
  // in the app view that form is gone. Loading last meant a missing form element
  // took the ornaments down with it.
  loadTree().catch(() => { document.getElementById('count').textContent = 'مش قادر أوصل للسيرفر'; revealTree(); });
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
  if (!EMBED) {
    wireOwnerCard();
    loadOwnerCard();
  }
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
      // Each refusal the server can return gets its own line. The catch-all
      // "جرب تاني" hid a real cause for hours: the ornament was not in the live
      // catalog, so no retry could ever work.
      err.textContent = code.includes('tree_full') ? 'الشجرة اتملت، جرب شجرة تانية'
        : code.includes('rate') ? 'علّقت كتير في وقت قصير، استنى شوية'
        : code.includes('decoration_unavailable') ? 'الزينة دي مش متاحة دلوقتي، اختار زينة تانية'
        : code.includes('slot_taken') ? 'المكان ده اتاخد، دوس تاني'
        : code.includes('message_invalid') ? 'الرسالة فاضية أو طويلة'
        : code.includes('sender_invalid') ? 'اكتب اسمك'
        : code.includes('tree_not_found') ? 'الشجرة مش موجودة'
        : 'مش قادر أعلقها دلوقتي، جرب تاني';
      // The raw code goes to the console, never to his screen.
      try { console.warn('add_decoration refused:', code); } catch (e2) {}
    } finally { btn.disabled = false; }
  };

});
