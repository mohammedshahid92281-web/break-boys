const LOGO = "assets/images/logo.jpg";
const WA = "917975780160";
const PRODUCTS_KEY = "bb-products";
const AUTH_KEY = "bb-admin-auth";
const SESSION_KEY = "bb-admin-session";
const PERSIST_KEY = "bb-admin-persist";
const AUTH_SALT = "bb-salt-2004:";
const DEFAULT_ADMIN_USER = "Shree Govinda R";
const DEFAULT_ADMIN_HASH = "36dc0348f687b0af6cd66d18046e7c3d53d4be4fef4ad753cdd83cd0cc9afcf9";

/* ===== DEFAULT PRODUCTS ===== */
const DEFAULT_PRODUCTS = [
  { id: "tee-crest", cat: "Clothes", name: "Crest tee, black", price: 699, mrp: 999, art: "tee", sizes: 1 },
  { id: "tee-over", cat: "Clothes", name: "Skull & wrench oversized tee", price: 849, mrp: 1199, art: "tee", sizes: 1, big: 1 },
  { id: "hood", cat: "Clothes", name: "Brotherhood hoodie", price: 1499, mrp: 1999, art: "hoodie", sizes: 1 },
  { id: "jkt-rider", cat: "Jackets", name: "Rider jacket with back crest", price: 2999, mrp: 3999, art: "jacket", sizes: 1 },
  { id: "jkt-bomber", cat: "Jackets", name: "Brotherhood bomber jacket", price: 2499, mrp: 3299, art: "jacket", sizes: 1, small: 1 },
  { id: "key-crest", cat: "Keychains", name: "Crest metal keychain", price: 199, mrp: 299, art: "key" },
  { id: "key-wrench", cat: "Keychains", name: "Crossed wrench keychain", price: 249, mrp: 349, art: "key", alt: 1 },
  { id: "f-ducati", cat: "Die-cast frames", name: "Ducati Panigale V4 S frame", price: 1299, mrp: 1699, img: "assets/images/frame-ducati.jpg" },
  { id: "f-huracan", cat: "Die-cast frames", name: "Lamborghini Huracán frame", price: 1299, mrp: 1699, img: "assets/images/frame-huracan.jpg" },
  { id: "f-redbull", cat: "Die-cast frames", name: "Red Bull F1 frame", price: 1299, mrp: 1699, img: "assets/images/frame-redbull.jpg" },
  { id: "f-ferrari", cat: "Die-cast frames", name: "Ferrari 12Cilindri frame", price: 1299, mrp: 1699, img: "assets/images/frame-ferrari.jpg" },
  { id: "f-dust", cat: "Die-cast frames", name: "Dust drift frame", price: 1199, mrp: 1599, img: "assets/images/frame-dust-drift.jpg" },
  { id: "f-flame", cat: "Die-cast frames", name: "Purple flames frame", price: 1199, mrp: 1599, img: "assets/images/frame-purple-flames.jpg" },
  { id: "f-neon", cat: "Die-cast frames", name: "Neon street frame", price: 1199, mrp: 1599, img: "assets/images/frame-neon-street.jpg" }
];

const REEL = [
  ["assets/videos/frame-ducati.mp4", "assets/images/frame-ducati.jpg", "f-ducati"],
  ["assets/videos/frame-huracan.mp4", "assets/images/frame-huracan.jpg", "f-huracan"],
  ["assets/videos/frame-redbull.mp4", "assets/images/frame-redbull.jpg", "f-redbull"],
  ["assets/videos/frame-ferrari.mp4", "assets/images/frame-ferrari.jpg", "f-ferrari"],
  ["assets/videos/frame-dust-drift.mp4", "assets/images/frame-dust-drift.jpg", "f-dust"],
  ["assets/videos/frame-purple-flames.mp4", "assets/images/frame-purple-flames.jpg", "f-flame"],
  ["assets/videos/frame-neon-street.mp4", "assets/images/frame-neon-street.jpg", "f-neon"]
];

const CATS = [
  { c: "Clothes", d: "Tees and hoodies with the crest", art: "tee" },
  { c: "Jackets", d: "Rider and bomber jackets", art: "jacket" },
  { c: "Keychains", d: "Metal crest keychains", art: "key" },
  { c: "Die-cast frames", d: "Framed bikes and cars", img: "assets/images/frame-redbull.jpg" }
];

const CATEGORY_OPTIONS = ["Clothes", "Jackets", "Keychains", "Die-cast frames"];

const memStore = {};
let memSessionHash = "";

const store = {
  get(k, d) {
    try {
      const v = localStorage.getItem(k);
      if (v !== null) return JSON.parse(v);
    } catch (e) {}
    return Object.prototype.hasOwnProperty.call(memStore, k) ? memStore[k] : d;
  },
  set(k, v) {
    memStore[k] = v;
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
    return true;
  },
  remove(k) {
    delete memStore[k];
    try {
      localStorage.removeItem(k);
    } catch (e) {}
  }
};

/** Pure-JS SHA-256 hex digest (works across file://, http://, https://, and sandboxed previews). */
function sha256(str) {
  const bytes = new TextEncoder().encode(str);
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ]);
  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
  ]);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const W = new Uint32Array(64);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));

  for (let i = 0; i < paddedLen; i += 64) {
    for (let t = 0; t < 16; t++) W[t] = view.getUint32(i + t * 4, false);
    for (let t = 16; t < 64; t++) {
      const s0 = rotr(W[t - 15], 7) ^ rotr(W[t - 15], 18) ^ (W[t - 15] >>> 3);
      const s1 = rotr(W[t - 2], 17) ^ rotr(W[t - 2], 19) ^ (W[t - 2] >>> 10);
      W[t] = (W[t - 16] + s0 + W[t - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let t = 0; t < 64; t++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[t] + W[t]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + temp1) >>> 0;
      d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
  }
  return [...H].map(v => v.toString(16).padStart(8, "0")).join("");
}

function getAuthRecord() {
  const saved = store.get(AUTH_KEY, null);
  if (saved && saved.hash && saved.user) return saved;
  return { user: DEFAULT_ADMIN_USER, hash: DEFAULT_ADMIN_HASH };
}

function hashCredentials(username, password) {
  return sha256(AUTH_SALT + username.trim().toLowerCase() + ":" + password);
}

function isAuthenticated() {
  const { hash } = getAuthRecord();
  if (memSessionHash === hash) return true;
  try {
    if (sessionStorage.getItem(SESSION_KEY) === hash) return true;
  } catch (e) {}
  return store.get(PERSIST_KEY, "") === hash;
}

function setAuthenticated(keepSignedIn) {
  const { hash } = getAuthRecord();
  memSessionHash = hash;
  try { sessionStorage.setItem(SESSION_KEY, hash); } catch (e) {}
  if (keepSignedIn) store.set(PERSIST_KEY, hash);
  else store.remove(PERSIST_KEY);
}

function clearAuthentication() {
  memSessionHash = "";
  try { sessionStorage.removeItem(SESSION_KEY); } catch (e) {}
  store.remove(PERSIST_KEY);
}

/** Format number as Indian Rupee price string. */
function rs(n) {
  return "₹" + Number(n || 0).toLocaleString("en-IN");
}

/** Escape HTML special characters for safe template rendering. */
function esc(value) {
  return String(value === null || value === undefined ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Load product list from storage, falling back to DEFAULT_PRODUCTS. */
function getProducts() {
  const saved = store.get(PRODUCTS_KEY, null);
  if (Array.isArray(saved)) return saved;
  return DEFAULT_PRODUCTS.map(p => ({ ...p }));
}

/** Persist product list to storage. */
function saveProducts(list) {
  return store.set(PRODUCTS_KEY, list);
}

/** Restore default product catalog in storage. */
function resetProducts() {
  store.remove(PRODUCTS_KEY);
  return DEFAULT_PRODUCTS.map(p => ({ ...p }));
}

/** Build a pre-filled WhatsApp chat URL. */
function buildWhatsAppUrl(message) {
  return "https://wa.me/" + WA + "?text=" + encodeURIComponent(message);
}

/** Open WhatsApp with a pre-filled message (only channel for ordering). */
function openWhatsApp(message) {
  const url = buildWhatsAppUrl(message);
  const ua = navigator.userAgent || "";
  const isMobile = /iPhone|iPad|iPod|Android/i.test(ua) || (navigator.maxTouchPoints > 1 && /Mac/i.test(ua));
  if (isMobile) {
    window.location.href = url;
    return;
  }
  const win = window.open(url, "_blank");
  if (win) {
    try { win.opener = null; } catch (e) {}
  } else {
    window.location.href = url;
  }
}

/** Render garment SVG artwork with the brand crest placed on it. */
function art(kind, o = {}) {
  const L = `<img src="${LOGO}" alt="" style="`;
  if (kind === "tee") {
    return `<div class="gart"><svg viewBox="0 0 200 200"><path d="M62 28 L86 18 Q100 32 114 18 L138 28 L178 58 L158 86 L142 76 L142 184 L58 184 L58 76 L42 86 L22 58 Z"/><path class="seam" d="M86 18 Q100 40 114 18"/></svg>${L}width:${o.big ? 44 : 30}%;left:${o.big ? 28 : 35}%;top:${o.big ? 34 : 36}%"></div>`;
  }
  if (kind === "hoodie") {
    return `<div class="gart"><svg viewBox="0 0 200 200"><path d="M70 30 Q100 2 130 30 L150 36 L184 120 L164 128 L144 86 L144 186 L56 186 L56 86 L36 128 L16 120 L50 36 Z"/><path class="seam" d="M78 32 Q100 62 122 32 M70 150 L130 150"/><path class="seam" d="M92 44 L90 74 M108 44 L110 74"/></svg>${L}width:30%;left:35%;top:${o.x || 40}%"></div>`;
  }
  if (kind === "jacket") {
    return `<div class="gart"><svg viewBox="0 0 200 200"><path d="M66 24 L86 18 L100 30 L114 18 L134 24 L152 34 L184 128 L164 136 L146 88 L146 186 L54 186 L54 88 L36 136 L16 128 L48 34 Z"/><path class="zip" d="M100 30 L100 186"/><path class="seam" d="M86 18 L80 52 L100 66 M114 18 L120 52 L100 66 M60 150 L84 150 M116 150 L140 150"/></svg>${L}width:${o.small ? 20 : 24}%;left:${o.small ? 66 : 64}%;top:30%;transform:translateX(-50%)"></div>`;
  }
  if (kind === "key") {
    return `<div class="gart"><svg viewBox="0 0 200 200"><circle cx="100" cy="34" r="18" style="fill:none;stroke:#8a857c;stroke-width:5"/><path style="fill:none;stroke:#8a857c;stroke-width:4" d="M100 52 L100 64"/>${o.alt ? '<path d="M84 64 L116 64 L116 76 L84 76 Z"/>' : ""}</svg>${L}width:${o.alt ? 58 : 62}%;left:${o.alt ? 21 : 19}%;top:${o.alt ? 38 : 34}%;box-shadow:0 0 0 4px #8a857c,0 6px 16px rgba(0,0,0,.35)"></div>`;
  }
  return "";
}

/** Render product thumbnail image or garment SVG artwork. */
function pic(p) {
  if (p.img) return `<img src="${esc(p.img)}" alt="${esc(p.name)}">`;
  return art(p.art || "tee", p);
}
