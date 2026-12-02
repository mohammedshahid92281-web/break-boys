const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

let PRODUCTS = getProducts();

/* ===== INTRO ===== */
const intro = $("#intro");
let introDone = false;

function endIntro() {
  if (introDone) return;
  introDone = true;
  if (intro) {
    intro.style.pointerEvents = "none";
    intro.classList.add("gone");
    setTimeout(() => intro.remove(), 900);
  }
  document.body.classList.remove("locked");
}

if (location.hash && ["#shop", "#reel", "#about", "#contact"].includes(location.hash)) {
  endIntro();
} else {
  setTimeout(endIntro, 4600);
}
$("#skip").onclick = endIntro;

/* ===== HERO SLIDER ===== */
const slides = $$(".slide");
const dots = $(".dots");
let cur = 0;
let timer;

slides.forEach((_, i) => {
  const b = document.createElement("button");
  b.type = "button";
  b.setAttribute("aria-label", "Slide " + (i + 1));
  b.onclick = () => go(i, true);
  dots.appendChild(b);
});

function go(i, user) {
  slides[cur].classList.remove("on");
  cur = (i + slides.length) % slides.length;
  slides[cur].classList.add("on");
  [...dots.children].forEach((d, j) => d.classList.toggle("on", j === cur));
  if (user) restart();
}

function restart() {
  clearInterval(timer);
  timer = setInterval(() => go(cur + 1), 6500);
}

$(".prev").onclick = () => go(cur - 1, true);
$(".next").onclick = () => go(cur + 1, true);
go(0);
restart();

/* ===== TILES ===== */
$("#tiles").innerHTML = CATS.map(t =>
  `<a class="tile" href="#shop" data-cat="${esc(t.c)}"><div class="art">${t.img ? `<img src="${esc(t.img)}" alt="${esc(t.c)}">` : art(t.art)}</div><div class="txt"><h3>${esc(t.c)}</h3><p>${esc(t.d)}</p></div></a>`
).join("");

/* ===== GRID + FILTERS ===== */
let filter = "all";
let query = "";
let showWish = false;
let wish = store.get("bb-wish", []);
let cart = store.get("bb-cart", []);

function getChipCategories() {
  const cats = new Set(["all", ...CATEGORY_OPTIONS]);
  visibleProducts().forEach(p => { if (p.cat) cats.add(p.cat); });
  return [...cats];
}

function renderChips() {
  const chipCats = getChipCategories();
  $("#chips").innerHTML = chipCats.map(c =>
    `<button type="button" class="chip" data-f="${esc(c)}">${c === "all" ? "All" : esc(c)}</button>`
  ).join("");
  $$("#chips .chip").forEach(b => {
    b.onclick = () => setFilter(b.dataset.f);
  });
}

function visibleProducts() {
  return PRODUCTS.filter(p => !p.hidden);
}

function setFilter(c) {
  filter = c || "all";
  showWish = false;
  query = "";
  $("#q").value = "";
  render();
}

function render() {
  renderChips();
  const activeList = visibleProducts();
  let list = activeList.filter(p => filter === "all" || p.cat === filter);

  if (query) {
    const q = query.toLowerCase();
    list = activeList.filter(p => (p.name + " " + p.cat).toLowerCase().includes(q));
  }
  if (showWish) {
    list = activeList.filter(p => wish.includes(p.id));
  }

  $("#shopTitle").textContent = showWish
    ? "Your wishlist"
    : query
      ? `Results for “${query}”`
      : filter === "all"
        ? "New drops"
        : filter;

  $("#wishBtn").setAttribute("aria-pressed", String(showWish));
  $$("#chips .chip").forEach(b => b.classList.toggle("on", !showWish && !query && b.dataset.f === filter));
  $$("nav.cats a[data-cat]").forEach(a => a.classList.toggle("on", !showWish && !query && a.dataset.cat === filter));

  const waIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/></svg>`;

  if (list.length) {
    $("#grid").innerHTML = list.map(p => {
      const mrp = Number(p.mrp) || Number(p.price);
      const off = mrp > p.price ? Math.round((1 - p.price / mrp) * 100) : 0;
      const saved = wish.includes(p.id);
      return `<article class="card">
        <div class="pic">
          ${off > 0 ? `<span class="off">${off}% off</span>` : ""}
          <button type="button" class="heart" data-w="${esc(p.id)}" aria-pressed="${saved}" aria-label="Save ${esc(p.name)} to wishlist">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg>
          </button>
          ${pic(p)}
        </div>
        <div class="info">
          <span class="cat">${esc(p.cat)}</span>
          <h3>${esc(p.name)}</h3>
          <div class="price"><b>${rs(p.price)}</b>${mrp > p.price ? `<s>${rs(mrp)}</s>` : ""}</div>
          <div class="row">
            ${p.sizes ? `<select aria-label="Size" id="sz-${esc(p.id)}"><option>S</option><option selected>M</option><option>L</option><option>XL</option><option>XXL</option></select>` : ""}
            <button type="button" class="add" data-a="${esc(p.id)}">Add to cart</button>
          </div>
          <button type="button" class="order-wa" data-wa="${esc(p.id)}">${waIcon}Order on WhatsApp</button>
        </div>
      </article>`;
    }).join("");
  } else {
    const emptyMsg = showWish
      ? "Nothing saved yet. Tap the heart on any product to keep it here."
      : "No products match that search. Try “jacket”, “keychain” or “frame”.";
    $("#grid").innerHTML = `<div class="empty"><p style="margin:0">${emptyMsg}</p><button type="button" class="btn-secondary" id="resetViewBtn">Show all products</button></div>`;
    $("#resetViewBtn").onclick = () => setFilter("all");
  }

  $$("[data-w]").forEach(b => { b.onclick = () => toggleWish(b.dataset.w, b); });
  $$("#grid [data-a]").forEach(b => { b.onclick = () => addToCart(b.dataset.a, b); });
  $$("#grid [data-wa]").forEach(b => { b.onclick = () => orderSingleOnWhatsApp(b.dataset.wa); });
}

function toggleWish(id, b) {
  wish = wish.includes(id) ? wish.filter(x => x !== id) : [...wish, id];
  store.set("bb-wish", wish);
  b.setAttribute("aria-pressed", String(wish.includes(id)));
  updateCounts();
  toast(wish.includes(id) ? "Saved to wishlist" : "Removed from wishlist");
  if (showWish) render();
}

/* ===== WHATSAPP SINGLE PRODUCT ORDER ===== */
function orderSingleOnWhatsApp(id) {
  const p = visibleProducts().find(x => x.id === id);
  if (!p) return;
  const sel = document.getElementById("sz-" + id);
  const size = sel ? sel.value : "";
  const msg =
    `Hi Break Boys Brotherhood, I’d like to order:\n\n` +
    `1. ${p.name}${size ? " (Size " + size + ")" : ""} x 1 = ${rs(p.price)}\n\n` +
    `Total: ${rs(p.price)}\n\nMy name:\nDelivery address:`;
  openWhatsApp(msg);
}

/* ===== NAVIGATION, SEARCH & WISHLIST ===== */
document.addEventListener("click", e => {
  const target = e.target && e.target.nodeType === 1 ? e.target : (e.target ? e.target.parentElement : null);
  if (!target) return;

  const adminTrigger = target.closest("[data-admin-open]");
  if (adminTrigger) {
    e.preventDefault();
    openAdminModal(true);
    return;
  }

  const catLink = target.closest("[data-cat]");
  if (catLink && catLink.dataset.cat) {
    e.preventDefault();
    setFilter(catLink.dataset.cat);
    $("#shop").scrollIntoView({ behavior: "smooth" });
  } else {
    const hashLink = target.closest('a[href^="#"]');
    if (hashLink) {
      const targetId = hashLink.getAttribute("href");
      if (targetId && targetId.length > 1 && targetId !== "#howModal") {
        const targetEl = document.querySelector(targetId);
        if (targetEl) {
          e.preventDefault();
          targetEl.scrollIntoView({ behavior: "smooth" });
        }
      }
    }
  }

  const searchForm = $("#searchForm");
  const searchToggle = $("#searchToggle");
  if (searchForm.classList.contains("open") && !searchForm.contains(target) && !searchToggle.contains(target)) {
    searchForm.classList.remove("open");
    searchToggle.setAttribute("aria-expanded", "false");
  }
});

$("#searchForm").onsubmit = e => {
  e.preventDefault();
  query = $("#q").value.trim();
  showWish = false;
  render();
  $("#shop").scrollIntoView({ behavior: "smooth" });
  $("#searchForm").classList.remove("open");
  $("#searchToggle").setAttribute("aria-expanded", "false");
};

$("#q").oninput = e => {
  if (!e.target.value) {
    query = "";
    render();
  }
};

$("#searchToggle").onclick = () => {
  const isOpen = $("#searchForm").classList.toggle("open");
  $("#searchToggle").setAttribute("aria-expanded", String(isOpen));
  if (isOpen) $("#q").focus();
};

$("#wishBtn").onclick = () => {
  showWish = !showWish;
  query = "";
  $("#q").value = "";
  render();
  $("#shop").scrollIntoView({ behavior: "smooth" });
};

/* ===== CART ===== */
function addToCart(id, btn) {
  const p = visibleProducts().find(x => x.id === id);
  if (!p) return;
  const sel = document.getElementById("sz-" + id);
  const size = sel ? sel.value : "";
  const key = id + "|" + size;
  const ex = cart.find(c => c.key === key);
  ex ? ex.q++ : cart.push({ key, id, size, q: 1 });
  saveCart();
  if (btn) {
    const orig = btn.textContent;
    btn.textContent = "Added";
    btn.classList.add("done");
    setTimeout(() => {
      btn.textContent = orig;
      btn.classList.remove("done");
    }, 1400);
  }
  toast(p.name + (size ? " (" + size + ")" : "") + " added to cart");
}

function cleanCart() {
  const valid = visibleProducts();
  const filtered = cart.filter(c => valid.some(p => p.id === c.id));
  if (filtered.length !== cart.length) {
    cart = filtered;
    store.set("bb-cart", cart);
  }
}

function saveCart() {
  store.set("bb-cart", cart);
  updateCounts();
  drawCart();
}

function updateCounts() {
  cleanCart();
  const validIds = new Set(visibleProducts().map(p => p.id));
  const activeWishCount = wish.filter(id => validIds.has(id)).length;
  const n = cart.reduce((a, c) => a + c.q, 0);
  $("#cartCount").textContent = n || "";
  $("#wishCount").textContent = activeWishCount || "";
}

function drawCart() {
  cleanCart();
  const valid = visibleProducts();
  const tot = cart.reduce((a, c) => {
    const p = valid.find(x => x.id === c.id);
    return p ? a + p.price * c.q : a;
  }, 0);

  $("#total").textContent = rs(tot);
  $("#sendWa").disabled = !cart.length;
  $("#clearCart").hidden = !cart.length;

  if (cart.length) {
    $("#ditems").innerHTML = cart.map((c, i) => {
      const p = valid.find(x => x.id === c.id);
      if (!p) return "";
      return `<div class="citem">
        <div class="th">${pic(p)}</div>
        <div>
          <b>${esc(p.name)}</b>
          <small>${c.size ? "Size " + esc(c.size) + " | " : ""}${rs(p.price)} each</small>
          <div class="qty">
            <button type="button" data-m="${i}" aria-label="One less">−</button>
            <span>${c.q}</span>
            <button type="button" data-p="${i}" aria-label="One more">+</button>
          </div>
        </div>
        <div class="cprice">${rs(p.price * c.q)}<button type="button" class="rm" data-r="${i}">Remove</button></div>
      </div>`;
    }).join("");
  } else {
    $("#ditems").innerHTML = `<div style="padding:28px 0;display:grid;gap:14px;justify-items:start">
      <p style="color:var(--muted);margin:0">Your cart is empty. Add a tee, jacket, keychain or frame and order directly on WhatsApp.</p>
      <button type="button" class="btn-secondary" id="browseFromCart">Browse products</button>
    </div>`;
    $("#browseFromCart").onclick = () => {
      openCart(false);
      $("#shop").scrollIntoView({ behavior: "smooth" });
    };
  }

  $$("[data-m]").forEach(b => {
    b.onclick = () => {
      const c = cart[b.dataset.m];
      if (!c) return;
      c.q > 1 ? c.q-- : cart.splice(b.dataset.m, 1);
      saveCart();
    };
  });
  $$("[data-p]").forEach(b => {
    b.onclick = () => {
      if (cart[b.dataset.p]) {
        cart[b.dataset.p].q++;
        saveCart();
      }
    };
  });
  $$("[data-r]").forEach(b => {
    b.onclick = () => {
      cart.splice(b.dataset.r, 1);
      saveCart();
    };
  });
}

function openCart(o) {
  $("#drawer").classList.toggle("on", o);
  $("#scrim").classList.toggle("on", o);
  $("#drawer").setAttribute("aria-hidden", String(!o));
  document.body.classList.toggle("locked", o);
}

$("#cartBtn").onclick = () => openCart(true);
$("#closeCart").onclick = $("#scrim").onclick = () => openCart(false);

$("#clearCart").onclick = () => {
  cart = [];
  saveCart();
  toast("Cart cleared");
};

$("#sendWa").onclick = () => {
  const valid = visibleProducts();
  if (!cart.length) return;
  let msg = "Hi Break Boys Brotherhood, I’d like to order:\n\n";
  let tot = 0;
  cart.forEach((c, i) => {
    const p = valid.find(x => x.id === c.id);
    if (!p) return;
    tot += p.price * c.q;
    msg += `${i + 1}. ${p.name}${c.size ? " (Size " + c.size + ")" : ""} x ${c.q} = ${rs(p.price * c.q)}\n`;
  });
  msg += `\nTotal: ${rs(tot)}\n\nMy name:\nDelivery address:`;
  openWhatsApp(msg);
};

/* ===== HOW TO ORDER MODAL ===== */
function openHowModal(open) {
  const modal = $("#howModal");
  modal.hidden = !open;
  document.body.classList.toggle("locked", open);
}

$("#howTo").onclick = e => {
  e.preventDefault();
  openHowModal(true);
};
$("#closeHow").onclick = () => openHowModal(false);
$("#howModal").onclick = e => {
  if (e.target === $("#howModal")) openHowModal(false);
};
$("#howWaBtn").onclick = () => {
  openWhatsApp("Hi Break Boys Brotherhood, I’d like to order.");
};
$("#howShopBtn").onclick = () => {
  openHowModal(false);
  $("#shop").scrollIntoView({ behavior: "smooth" });
};

document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    openCart(false);
    openHowModal(false);
    openAdminModal(false);
    $("#searchForm").classList.remove("open");
    $("#searchToggle").setAttribute("aria-expanded", "false");
  }
});

/* ===== IN-PAGE ADMIN LOGIN & PRODUCT EDITOR ===== */
let admEditId = "";
let admPendingDeleteId = "";
let admDeleteTimer = null;

function openAdminModal(open) {
  const modal = $("#adminModal");
  if (!modal) return;
  modal.hidden = !open;
  document.body.classList.toggle("locked", open);
  if (open) syncAdminModalView();
}

function syncAdminModalView() {
  const authed = isAuthenticated();
  $("#admLoginPane").hidden = authed;
  $("#admDashPane").hidden = !authed;
  $("#admLoginErr").hidden = true;
  if (authed) {
    PRODUCTS = getProducts();
    renderAdminModalList();
  } else {
    $("#admFormWrap").hidden = true;
    setTimeout(() => { const u = $("#admUser"); if (u) u.focus(); }, 40);
  }
}

function renderAdminModalList() {
  $("#admList").innerHTML = PRODUCTS.map(p => `
    <div class="adm-item ${p.hidden ? "is-hidden" : ""}">
      <div class="adm-item-meta">
        <b>${esc(p.name)}</b>
        <small>${esc(p.cat)} · ${rs(p.price)} (MRP ${rs(p.mrp || p.price)})${p.hidden ? " · Hidden" : ""}</small>
      </div>
      <div class="adm-item-btns">
        <button type="button" class="adm-mini" data-adm-edit="${esc(p.id)}">Edit</button>
        <button type="button" class="adm-mini" data-adm-toggle="${esc(p.id)}">${p.hidden ? "Show" : "Hide"}</button>
        <button type="button" class="adm-mini del" data-adm-del="${esc(p.id)}">Delete</button>
      </div>
    </div>`).join("");

  $$("[data-adm-edit]").forEach(b => { b.onclick = () => openAdmProdForm(b.dataset.admEdit); });
  $$("[data-adm-toggle]").forEach(b => {
    b.onclick = () => {
      const p = PRODUCTS.find(x => x.id === b.dataset.admToggle);
      if (!p) return;
      p.hidden = !p.hidden;
      commitStorefrontProducts(p.hidden ? "Product hidden" : "Product visible");
    };
  });
  $$("[data-adm-del]").forEach(b => {
    b.onclick = () => {
      const id = b.dataset.admDel;
      if (admPendingDeleteId !== id) {
        admPendingDeleteId = id;
        b.textContent = "Confirm?";
        clearTimeout(admDeleteTimer);
        admDeleteTimer = setTimeout(() => {
          admPendingDeleteId = "";
          b.textContent = "Delete";
        }, 3000);
        return;
      }
      admPendingDeleteId = "";
      clearTimeout(admDeleteTimer);
      PRODUCTS = PRODUCTS.filter(x => x.id !== id);
      commitStorefrontProducts("Product deleted");
    };
  });
}

function commitStorefrontProducts(msg) {
  saveProducts(PRODUCTS);
  renderAdminModalList();
  render();
  renderReel();
  updateCounts();
  drawCart();
  if (msg) toast(msg);
}

function openAdmProdForm(id = "") {
  const p = id ? PRODUCTS.find(x => x.id === id) : null;
  admEditId = p ? p.id : "";
  $("#admFormTitle").textContent = p ? "Edit Product" : "Add Product";
  $("#admName").value = p ? p.name : "";
  $("#admCat").value = p && CATEGORY_OPTIONS.includes(p.cat) ? p.cat : "Clothes";
  $("#admPrice").value = p ? p.price : 699;
  $("#admMrp").value = p ? (p.mrp || p.price) : 999;
  $("#admSizes").checked = p ? Boolean(p.sizes) : true;
  $("#admImg").value = p && p.img ? p.img : "";
  $("#admFormWrap").hidden = false;
  $("#admName").focus();
}

$("#adminBtn").onclick = () => openAdminModal(true);
$("#closeAdmin").onclick = () => openAdminModal(false);
$("#adminModal").onclick = e => { if (e.target === $("#adminModal")) openAdminModal(false); };

$("#admTogglePw").onclick = () => {
  const input = $("#admPass");
  const show = input.type === "password";
  input.type = show ? "text" : "password";
  $("#admTogglePw").textContent = show ? "Hide" : "Show";
};

$("#admLoginForm").onsubmit = e => {
  e.preventDefault();
  const user = $("#admUser").value.trim();
  const pass = $("#admPass").value;
  const auth = getAuthRecord();
  if (hashCredentials(user, pass) === auth.hash) {
    setAuthenticated(false);
    $("#admPass").value = "";
    syncAdminModalView();
    toast("Signed in as admin");
  } else {
    $("#admLoginErr").textContent = "Invalid username or password.";
    $("#admLoginErr").hidden = false;
  }
};

$("#admLogoutBtn").onclick = () => {
  clearAuthentication();
  syncAdminModalView();
  toast("Signed out");
};

$("#admAddBtn").onclick = () => openAdmProdForm("");
$("#admCancelProdBtn").onclick = () => { $("#admFormWrap").hidden = true; };

$("#admProdForm").onsubmit = e => {
  e.preventDefault();
  const name = $("#admName").value.trim() || "New product";
  const cat = $("#admCat").value;
  const price = Math.max(1, parseInt($("#admPrice").value, 10) || 1);
  const mrp = Math.max(price, parseInt($("#admMrp").value, 10) || price);
  const sizes = $("#admSizes").checked ? 1 : 0;
  const img = $("#admImg").value.trim();

  if (admEditId) {
    const idx = PRODUCTS.findIndex(x => x.id === admEditId);
    if (idx !== -1) {
      const updated = { ...PRODUCTS[idx], name, cat, price, mrp };
      if (sizes) updated.sizes = 1; else delete updated.sizes;
      if (img) { updated.img = img; delete updated.art; }
      PRODUCTS[idx] = updated;
    }
  } else {
    const id = (name.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 20) || "item") + "-" + Date.now().toString(36).slice(-4);
    const created = { id, cat, name, price, mrp };
    if (sizes) created.sizes = 1;
    if (img) created.img = img;
    else created.art = cat === "Jackets" ? "jacket" : cat === "Keychains" ? "key" : "tee";
    PRODUCTS.unshift(created);
  }

  $("#admFormWrap").hidden = true;
  commitStorefrontProducts(admEditId ? "Product updated" : "Product added");
};

/* ===== REEL ===== */
const io = new IntersectionObserver(es => {
  es.forEach(en => {
    const v = en.target;
    if (en.isIntersecting) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  });
}, { threshold: 0.5 });

function renderReel() {
  const valid = visibleProducts();
  const items = REEL.map(([v, poster, id]) => {
    const pr = valid.find(x => x.id === id);
    if (!pr) return "";
    return `<figure>
      <video src="${esc(v)}" poster="${esc(poster)}" muted loop playsinline webkit-playsinline preload="metadata" aria-label="${esc(pr.name)}"></video>
      <figcaption>
        <span>${esc(pr.name)}</span>
        <div class="reel-btns">
          <button type="button" data-a="${esc(id)}">Add ${rs(pr.price)}</button>
          <button type="button" class="reel-wa" data-wa="${esc(id)}">Order</button>
        </div>
      </figcaption>
    </figure>`;
  }).join("");

  $("#reelRow").innerHTML = items;

  $$("#reelRow [data-a]").forEach(b => {
    b.onclick = () => addToCart(b.dataset.a, b);
  });
  $$("#reelRow [data-wa]").forEach(b => {
    b.onclick = () => orderSingleOnWhatsApp(b.dataset.wa);
  });
  $$("#reelRow video").forEach(v => {
    v.onclick = () => {
      if (v.paused) v.play().catch(() => {});
      else v.pause();
    };
    io.observe(v);
  });
  $$(".hero-vid").forEach(v => io.observe(v));
}

/* ===== TOAST ===== */
let tt;
function toast(t, ms = 2000) {
  const el = $("#toast");
  el.textContent = t;
  el.classList.add("on");
  clearTimeout(tt);
  tt = setTimeout(() => el.classList.remove("on"), ms);
}

/* ===== SYNC EDITS FROM ADMIN TAB ===== */
window.addEventListener("storage", e => {
  if (e.key === PRODUCTS_KEY) {
    PRODUCTS = getProducts();
    render();
    renderReel();
    updateCounts();
    drawCart();
  }
});

$("#yr").textContent = new Date().getFullYear();
render();
renderReel();
updateCounts();
drawCart();
window.__BB_STORE_READY__ = true;
