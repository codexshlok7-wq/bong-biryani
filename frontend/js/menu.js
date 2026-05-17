// ─── menu.js — Menu Page Logic ───────────────────────────────────────────────

const API_BASE = "";
const TAX_RATE = 0.05;
const DELIVERY_FEE = 30;

const CATEGORY_ICONS = {
  all: "🍽️",
  biryani: "🍛",
  chaap: "🍖",
  desserts: "🍮",
  drinks: "🥤",
};

const MENU_EMOJIS = {
  "mutton-biryani": "🍛",
  "chicken-biryani": "🍗",
  "egg-biryani": "🥚",
  "prawn-biryani": "🦐",
  "mutton-chaap": "🍖",
  "chicken-chaap": "🍗",
  "special-chaap": "🍽️",
  firni: "🍮",
  rasgulla: "🍡",
  "rose-sharbat": "🌹",
  "masala-lassi": "🥛",
  "half-mutton-biryani": "🍛",
};

let allMenuItems = [];
let currentCategory = "all";

// ─── Fetch Menu from API ───────────────────────────────────────────────────
async function fetchMenu() {
  showSkeletons();
  try {
    const res = await fetch(`${API_BASE}/api/menu`);
    if (!res.ok) throw new Error("Failed to fetch menu");
    const data = await res.json();
    allMenuItems = data.data || [];
    renderCategories();
    renderMenu(allMenuItems);
  } catch (err) {
    console.error(err);
    document.getElementById("menu-grid").innerHTML = `
      <div class="col-span-full text-center py-16 text-gray-400">
        <div style="font-size:3rem">😔</div>
        <p class="mt-4 text-lg">Oops! Menu couldn't load. Please refresh.</p>
      </div>`;
  }
}

// ─── Skeleton Loader ───────────────────────────────────────────────────────
function showSkeletons() {
  const grid = document.getElementById("menu-grid");
  grid.innerHTML = Array(6)
    .fill(0)
    .map(
      () => `
    <div class="card p-0 overflow-hidden">
      <div class="skeleton" style="height:200px"></div>
      <div class="p-4 space-y-3">
        <div class="skeleton" style="height:20px; width:70%"></div>
        <div class="skeleton" style="height:14px; width:100%"></div>
        <div class="skeleton" style="height:14px; width:85%"></div>
        <div class="skeleton" style="height:38px; margin-top:12px"></div>
      </div>
    </div>`
    )
    .join("");
}

// ─── Render Category Pills ─────────────────────────────────────────────────
function renderCategories() {
  const categories = ["all", ...new Set(allMenuItems.map((i) => i.category))];
  const container = document.getElementById("category-container");
  container.innerHTML = categories
    .map(
      (cat) => `
    <button
      class="category-pill ${cat === currentCategory ? "active" : ""}"
      data-category="${cat}"
      onclick="filterByCategory('${cat}')"
    >
      ${CATEGORY_ICONS[cat] || "🍴"} ${cat.charAt(0).toUpperCase() + cat.slice(1)}
    </button>`
    )
    .join("");
}

// ─── Filter Menu ───────────────────────────────────────────────────────────
function filterByCategory(cat) {
  currentCategory = cat;
  document.querySelectorAll(".category-pill").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.category === cat);
  });
  const filtered =
    cat === "all" ? allMenuItems : allMenuItems.filter((i) => i.category === cat);
  renderMenu(filtered);
}

// ─── Spice Level Visual ────────────────────────────────────────────────────
function renderSpice(level) {
  const levels = { none: 0, mild: 1, medium: 2, hot: 3 };
  const count = levels[level] ?? 0;
  return Array(3)
    .fill(0)
    .map(
      (_, i) =>
        `<span class="spice-dot ${i < count ? "active" : "inactive"}"></span>`
    )
    .join("");
}

// ─── Render Menu Grid ──────────────────────────────────────────────────────
function renderMenu(items) {
  const grid = document.getElementById("menu-grid");
  if (!items.length) {
    grid.innerHTML = `<div class="col-span-full text-center py-16 text-gray-400">
      <div style="font-size:3rem">🍽️</div>
      <p class="mt-4 text-lg">No items in this category yet.</p>
    </div>`;
    return;
  }

  grid.innerHTML = items
    .map(
      (item) => `
    <div class="card" id="menu-card-${item.id}" style="animation: fadeInUp 0.4s ease both">
      <div class="menu-img-placeholder">
        ${MENU_EMOJIS[item.image] || "🍴"}
      </div>
      <div class="p-4">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; margin-bottom:6px">
          <h3 style="font-family:'Playfair Display',serif; font-size:1.1rem; color:#FFF8F0; font-weight:600; line-height:1.3">
            ${item.name}
          </h3>
          ${item.isBestseller ? `<span class="bestseller-badge" style="white-space:nowrap">⭐ Best</span>` : ""}
        </div>
        <p style="font-size:0.8rem; color:#9ca3af; margin-bottom:10px; line-height:1.5">${item.description}</p>
        <div style="display:flex; align-items:center; gap:8px; margin-bottom:12px">
          <div style="display:flex; gap:3px" title="Spice Level: ${item.spiceLevel}">
            ${renderSpice(item.spiceLevel)}
          </div>
          <span style="font-size:0.75rem; color:#9ca3af; text-transform:capitalize">${item.spiceLevel}</span>
          <span style="margin-left:auto; font-size:0.75rem; padding:2px 8px; border-radius:50px; background:${item.isVeg ? "rgba(34,197,94,0.15)" : "rgba(239,68,68,0.15)"}; color:${item.isVeg ? "#4ade80" : "#f87171"}; border:1px solid ${item.isVeg ? "rgba(34,197,94,0.3)" : "rgba(239,68,68,0.3)"}">
            ${item.isVeg ? "🟢 Veg" : "🔴 Non-Veg"}
          </span>
        </div>
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:14px">
          <span style="font-size:1.4rem; font-weight:700; color:#E65C00">₹${item.price}</span>
        </div>
        <div id="cart-action-${item.id}">
          <button class="btn-cart" onclick="addToCart('${item.id}')">
            🛒 Add to Cart
          </button>
        </div>
      </div>
    </div>`
    )
    .join("");
}

// ─── Cart Logic ────────────────────────────────────────────────────────────
function addToCart(itemId) {
  const item = allMenuItems.find((i) => i.id === itemId);
  if (!item) return;

  let cart = getCart();
  const existing = cart.find((c) => c.id === itemId);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ id: item.id, name: item.name, price: item.price, quantity: 1 });
  }
  saveCart(cart);
  renderCartActionButton(itemId, cart);
  updateCartSidebar();
  showToast(`${item.name} added to cart!`);
}

function changeQuantity(itemId, delta) {
  let cart = getCart();
  const existing = cart.find((c) => c.id === itemId);
  if (!existing) return;
  existing.quantity += delta;
  if (existing.quantity <= 0) {
    cart = cart.filter((c) => c.id !== itemId);
  }
  saveCart(cart);
  renderCartActionButton(itemId, cart);
  updateCartSidebar();
}

function renderCartActionButton(itemId, cart) {
  const el = document.getElementById(`cart-action-${itemId}`);
  if (!el) return;
  const inCart = cart.find((c) => c.id === itemId);
  if (!inCart) {
    el.innerHTML = `<button class="btn-cart" onclick="addToCart('${itemId}')">🛒 Add to Cart</button>`;
  } else {
    el.innerHTML = `
      <div class="qty-control">
        <button class="qty-btn" onclick="changeQuantity('${itemId}', -1)">−</button>
        <span style="font-weight:700; font-size:1.1rem; min-width:24px; text-align:center; color:#FFF8F0">${inCart.quantity}</span>
        <button class="qty-btn" onclick="changeQuantity('${itemId}', 1)">+</button>
      </div>`;
  }
}

// ─── Cart Sidebar ──────────────────────────────────────────────────────────
function openCart() {
  document.getElementById("cart-sidebar").classList.add("open");
  document.getElementById("cart-overlay").classList.add("open");
  document.body.style.overflow = "hidden";
  updateCartSidebar();
}

function closeCart() {
  document.getElementById("cart-sidebar").classList.remove("open");
  document.getElementById("cart-overlay").classList.remove("open");
  document.body.style.overflow = "";
}

function updateCartSidebar() {
  const cart = getCart();
  const container = document.getElementById("cart-items-container");
  const emptyMsg = document.getElementById("cart-empty");
  const cartFooter = document.getElementById("cart-footer");

  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = "";
    emptyMsg.style.display = "flex";
    cartFooter.style.display = "none";
    return;
  }

  emptyMsg.style.display = "none";
  cartFooter.style.display = "block";

  container.innerHTML = cart
    .map(
      (item) => `
    <div style="display:flex; align-items:center; gap:12px; padding:14px 0; border-bottom:1px solid rgba(230,92,0,0.15)">
      <div style="font-size:1.8rem; width:48px; height:48px; display:flex; align-items:center; justify-content:center; background:rgba(230,92,0,0.1); border-radius:10px;">
        ${MENU_EMOJIS[allMenuItems.find((m) => m.id === item.id)?.image] || "🍴"}
      </div>
      <div style="flex:1; min-width:0">
        <p style="font-size:0.875rem; font-weight:600; color:#FFF8F0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis">${item.name}</p>
        <p style="font-size:0.8rem; color:#E65C00; font-weight:700">₹${item.price}</p>
      </div>
      <div class="qty-control" style="gap:6px">
        <button class="qty-btn" onclick="changeQuantity('${item.id}', -1)" style="width:26px; height:26px; font-size:0.9rem">−</button>
        <span style="font-weight:700; color:#FFF8F0; min-width:20px; text-align:center">${item.quantity}</span>
        <button class="qty-btn" onclick="changeQuantity('${item.id}', 1)" style="width:26px; height:26px; font-size:0.9rem">+</button>
      </div>
    </div>`
    )
    .join("");

  // Pricing
  const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax + DELIVERY_FEE;

  document.getElementById("cart-subtotal").textContent = `₹${subtotal.toFixed(0)}`;
  document.getElementById("cart-tax").textContent = `₹${tax.toFixed(0)}`;
  document.getElementById("cart-delivery").textContent = `₹${DELIVERY_FEE}`;
  document.getElementById("cart-total").textContent = `₹${total.toFixed(0)}`;
}

// ─── Sync button states on load ───────────────────────────────────────────
function syncButtonStates() {
  const cart = getCart();
  allMenuItems.forEach((item) => renderCartActionButton(item.id, cart));
}

// ─── Init ──────────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  fetchMenu().then(() => syncButtonStates());

  // Cart toggle
  const cartBtn = document.getElementById("cart-toggle-btn");
  const overlay = document.getElementById("cart-overlay");
  if (cartBtn) cartBtn.addEventListener("click", openCart);
  if (overlay) overlay.addEventListener("click", closeCart);
});

// Add fadeInUp keyframes dynamically
const style = document.createElement("style");
style.textContent = `
  @keyframes fadeInUp {
    from { opacity: 0; transform: translateY(20px); }
    to   { opacity: 1; transform: translateY(0); }
  }`;
document.head.appendChild(style);
