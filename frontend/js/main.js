// ─── main.js — Global Utilities ─────────────────────────────────────────────

/* ── Navbar scroll effect ── */
function initNavbar() {
  const navbar = document.getElementById("navbar");
  if (!navbar) return;
  const handler = () => {
    if (window.scrollY > 40) navbar.classList.add("scrolled");
    else navbar.classList.remove("scrolled");
  };
  window.addEventListener("scroll", handler, { passive: true });
  handler();
}

/* ── Mobile nav toggle ── */
function initMobileNav() {
  const toggle = document.getElementById("mobile-menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  if (!toggle || !mobileMenu) return;
  toggle.addEventListener("click", () => {
    mobileMenu.classList.toggle("hidden");
    const icon = toggle.querySelector("svg");
    if (icon) {
      const isOpen = !mobileMenu.classList.contains("hidden");
      icon.innerHTML = isOpen
        ? `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />`
        : `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />`;
    }
  });
}

/* ── Toast notifications ── */
function showToast(message, type = "success") {
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    document.body.appendChild(container);
  }
  const toast = document.createElement("div");
  toast.className = "toast";
  const icon = type === "success" ? "✅" : type === "error" ? "❌" : "ℹ️";
  toast.innerHTML = `<span style="margin-right:8px">${icon}</span>${message}`;
  container.appendChild(toast);
  setTimeout(() => {
    if (toast.parentNode) toast.parentNode.removeChild(toast);
  }, 3000);
}

/* ── Scroll reveal animations ── */
function initReveal() {
  const els = document.querySelectorAll(".reveal");
  if (!els.length) return;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  els.forEach((el) => observer.observe(el));
}

/* ── Active nav link highlighter ── */
function highlightNavLink() {
  const path = window.location.pathname;
  document.querySelectorAll(".nav-link").forEach((link) => {
    const href = link.getAttribute("href") || "";
    if (
      (path === "/" && href === "/") ||
      (path !== "/" && href !== "/" && path.includes(href.split(".")[0]))
    ) {
      link.classList.add("active");
    }
  });
}

/* ── Floating particles (hero) ── */
function initParticles() {
  const container = document.getElementById("particle-container");
  if (!container) return;
  for (let i = 0; i < 15; i++) {
    const p = document.createElement("div");
    p.className = "particle";
    const size = Math.random() * 6 + 3;
    p.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${Math.random() * 100}%;
      animation-duration: ${Math.random() * 15 + 10}s;
      animation-delay: ${Math.random() * 10}s;
    `;
    container.appendChild(p);
  }
}

/* ── Cart count badge (shared across pages) ── */
function updateCartBadge() {
  const badge = document.getElementById("cart-count-badge");
  if (!badge) return;
  const cart = getCart();
  const total = cart.reduce((s, i) => s + i.quantity, 0);
  badge.textContent = total;
  badge.style.display = total > 0 ? "flex" : "none";
}

/* ── Cart helpers (localStorage) ── */
function getCart() {
  try {
    return JSON.parse(localStorage.getItem("bb_cart") || "[]");
  } catch {
    return [];
  }
}
function saveCart(cart) {
  localStorage.setItem("bb_cart", JSON.stringify(cart));
  updateCartBadge();
}
function clearCart() {
  localStorage.removeItem("bb_cart");
  updateCartBadge();
}

/* ── Number formatter ── */
function formatPrice(amount) {
  return "₹" + Number(amount).toFixed(0);
}

/* ── Init on DOM ready ── */
document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  initMobileNav();
  initReveal();
  highlightNavLink();
  initParticles();
  updateCartBadge();
});
