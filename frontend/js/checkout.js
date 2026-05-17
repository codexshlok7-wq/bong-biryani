// ─── checkout.js — Checkout Page Logic ──────────────────────────────────────

const API_BASE_URL = "";
const TAX_RATE_CO = 0.05;
const DELIVERY_FEE_CO = 30;

// ─── Render Order Summary ──────────────────────────────────────────────────
function renderOrderSummary() {
  const cart = getCart();
  const container = document.getElementById("order-summary-items");
  const emptyMsg = document.getElementById("checkout-empty");
  const checkoutForm = document.getElementById("checkout-content");

  if (!container) return;

  if (cart.length === 0) {
    if (emptyMsg) emptyMsg.style.display = "flex";
    if (checkoutForm) checkoutForm.style.display = "none";
    return;
  }

  if (emptyMsg) emptyMsg.style.display = "none";
  if (checkoutForm) checkoutForm.style.display = "grid";

  const MENU_EMOJIS = {
    "mutton-biryani": "🍛", "chicken-biryani": "🍗", "egg-biryani": "🥚",
    "prawn-biryani": "🦐", "mutton-chaap": "🍖", "chicken-chaap": "🍗",
    "special-chaap": "🍽️", firni: "🍮", rasgulla: "🍡",
    "rose-sharbat": "🌹", "masala-lassi": "🥛", "half-mutton-biryani": "🍛",
  };

  // Fetch full menu to get image keys
  fetch(`${API_BASE_URL}/api/menu`)
    .then((r) => r.json())
    .then((data) => {
      const menuItems = data.data || [];
      container.innerHTML = cart
        .map((item) => {
          const menuItem = menuItems.find((m) => m.id === item.id);
          const emoji = menuItem ? (MENU_EMOJIS[menuItem.image] || "🍴") : "🍴";
          return `
          <div style="display:flex; align-items:center; gap:12px; padding:12px 0; border-bottom:1px solid rgba(230,92,0,0.15)">
            <div style="font-size:1.6rem; width:44px; height:44px; display:flex; align-items:center; justify-content:center; background:rgba(230,92,0,0.1); border-radius:8px; flex-shrink:0;">
              ${emoji}
            </div>
            <div style="flex:1">
              <p style="font-size:0.875rem; font-weight:600; color:#FFF8F0">${item.name}</p>
              <p style="font-size:0.8rem; color:#9ca3af">Qty: ${item.quantity} × ₹${item.price}</p>
            </div>
            <span style="font-size:0.9rem; font-weight:700; color:#E65C00">₹${(item.price * item.quantity).toFixed(0)}</span>
          </div>`;
        })
        .join("");

      updatePricingSummary(cart);
    })
    .catch(() => {
      container.innerHTML = cart
        .map((item) => `
          <div style="display:flex; justify-content:space-between; padding:10px 0; border-bottom:1px solid rgba(230,92,0,0.15)">
            <div>
              <p style="font-size:0.875rem; font-weight:600; color:#FFF8F0">${item.name}</p>
              <p style="font-size:0.8rem; color:#9ca3af">Qty: ${item.quantity}</p>
            </div>
            <span style="color:#E65C00; font-weight:700">₹${(item.price * item.quantity).toFixed(0)}</span>
          </div>`
        )
        .join("");
      updatePricingSummary(cart);
    });
}

function updatePricingSummary(cart) {
  const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const tax = subtotal * TAX_RATE_CO;
  const total = subtotal + tax + DELIVERY_FEE_CO;

  const set = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };
  set("co-subtotal", `₹${subtotal.toFixed(0)}`);
  set("co-tax", `₹${tax.toFixed(0)}`);
  set("co-delivery", `₹${DELIVERY_FEE_CO}`);
  set("co-total", `₹${total.toFixed(0)}`);

  return { subtotal, tax, total };
}

// ─── Form Validation ───────────────────────────────────────────────────────
function validateField(id, errorId, condition, message) {
  const field = document.getElementById(id);
  const error = document.getElementById(errorId);
  if (!field || !error) return true;
  if (!condition(field.value)) {
    field.classList.add("error");
    error.textContent = message;
    error.classList.add("show");
    return false;
  }
  field.classList.remove("error");
  error.classList.remove("show");
  return true;
}

function validateForm() {
  const v1 = validateField(
    "cust-name", "err-name",
    (v) => v.trim().length >= 2,
    "Please enter your full name (at least 2 characters)."
  );
  const v2 = validateField(
    "cust-phone", "err-phone",
    (v) => /^[6-9]\d{9}$/.test(v.trim()),
    "Please enter a valid 10-digit Indian mobile number."
  );
  const v3 = validateField(
    "cust-address", "err-address",
    (v) => v.trim().length >= 10,
    "Please enter your full delivery address in Barasat."
  );
  return v1 && v2 && v3;
}

// ─── Clear errors on input ─────────────────────────────────────────────────
["cust-name", "cust-phone", "cust-address"].forEach((id) => {
  document.addEventListener("DOMContentLoaded", () => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("input", () => {
      el.classList.remove("error");
      const errId = "err-" + id.split("-")[1];
      const err = document.getElementById(errId);
      if (err) err.classList.remove("show");
    });
  });
});

// ─── Submit Order ──────────────────────────────────────────────────────────
async function submitOrder(e) {
  e.preventDefault();
  if (!validateForm()) return;

  const cart = getCart();
  if (cart.length === 0) {
    showToast("Your cart is empty!", "error");
    return;
  }

  const btn = document.getElementById("place-order-btn");
  const btnText = document.getElementById("place-order-text");
  const btnLoader = document.getElementById("place-order-loader");

  btn.disabled = true;
  btnText.style.display = "none";
  btnLoader.style.display = "inline-flex";

  const payload = {
    customer: {
      name: document.getElementById("cust-name").value.trim(),
      phone: document.getElementById("cust-phone").value.trim(),
      address: document.getElementById("cust-address").value.trim(),
      notes: (document.getElementById("cust-notes") || { value: "" }).value.trim(),
    },
    items: cart,
  };

  try {
    const res = await fetch(`${API_BASE_URL}/api/order`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();

    if (data.success) {
      // Save order info for confirmation page
      localStorage.setItem("bb_last_order", JSON.stringify({
        orderId: data.orderId,
        estimatedTime: data.estimatedTime,
        total: data.total,
        customerName: payload.customer.name,
      }));
      clearCart();
      window.location.href = "/order-confirm.html";
    } else {
      showToast(data.message || "Order failed. Please try again.", "error");
      btn.disabled = false;
      btnText.style.display = "inline";
      btnLoader.style.display = "none";
    }
  } catch (err) {
    console.error(err);
    showToast("Network error. Please check your connection.", "error");
    btn.disabled = false;
    btnText.style.display = "inline";
    btnLoader.style.display = "none";
  }
}

// ─── Init ──────────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  renderOrderSummary();
  const form = document.getElementById("checkout-form");
  if (form) form.addEventListener("submit", submitOrder);
});
