let adminPassword = localStorage.getItem("bb_admin_pwd") || "";
let pollingInterval = null;

document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("admin-login-form");
  const loginOverlay = document.getElementById("login-overlay");
  
  if (adminPassword) {
    checkAuthAndLoad();
  }

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const pwd = document.getElementById("admin-password").value;
    const errEl = document.getElementById("login-error");
    
    // Quick test
    const res = await fetch("/api/order/admin", {
      headers: { "x-admin-password": pwd }
    });
    
    if (res.ok) {
      adminPassword = pwd;
      localStorage.setItem("bb_admin_pwd", pwd);
      errEl.classList.remove("show");
      checkAuthAndLoad();
    } else {
      errEl.textContent = "Invalid password!";
      errEl.classList.add("show");
    }
  });
});

async function checkAuthAndLoad() {
  document.getElementById("login-overlay").style.display = "none";
  document.getElementById("dashboard-content").style.display = "block";
  
  fetchOrders();
  
  // Poll every 10 seconds
  if(pollingInterval) clearInterval(pollingInterval);
  pollingInterval = setInterval(fetchOrders, 10000);
}

function logoutAdmin() {
  localStorage.removeItem("bb_admin_pwd");
  location.reload();
}

async function fetchOrders() {
  try {
    const res = await fetch("/api/order/admin", {
      headers: { "x-admin-password": adminPassword }
    });
    
    if (res.status === 401) {
      logoutAdmin();
      return;
    }
    
    const data = await res.json();
    if (data.success) {
      renderOrders(data.data);
    }
  } catch (err) {
    console.error("Error fetching orders:", err);
  }
}

function renderOrders(orders) {
  const grid = document.getElementById("orders-grid");
  const empty = document.getElementById("orders-empty");
  const statActive = document.getElementById("stat-active");
  const statTotal = document.getElementById("stat-total");
  
  if (!orders || orders.length === 0) {
    grid.innerHTML = "";
    empty.style.display = "block";
    statActive.textContent = "0";
    statTotal.textContent = "0";
    return;
  }
  
  empty.style.display = "none";
  
  // Stats
  let activeCount = 0;
  let html = "";
  
  orders.forEach(order => {
    if (order.status !== 'Delivered') activeCount++;
    
    const id = order._id || order.orderId;
    const date = new Date(order.createdAt || order.placedAt);
    const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    // Map status classes
    let statusClass = "status-Received";
    if (order.status === 'Preparing') statusClass = "status-Preparing";
    if (order.status === 'Out for Delivery') statusClass = "status-Out";
    if (order.status === 'Delivered') statusClass = "status-Delivered";

    // Build Items List
    let itemsHtml = order.items.map(item => 
      `<div class="flex justify-between text-sm"><span class="text-gray-300">${item.quantity}x ${item.name}</span><span>₹${(item.price * item.quantity).toFixed(0)}</span></div>`
    ).join("");

    html += `
      <div class="admin-card relative">
        <div class="flex justify-between items-start mb-4">
          <div>
            <p class="text-xs text-gray-500 mb-1">${timeStr} · ${date.toLocaleDateString()}</p>
            <h3 class="font-bold text-lg">#${id.substring(id.length - 8).toUpperCase()}</h3>
          </div>
          <span class="status-badge ${statusClass}">${order.status}</span>
        </div>
        
        <div class="mb-4">
          <p class="font-semibold text-[#FFF8F0]">${order.customerName}</p>
          <p class="text-sm text-gray-400">📞 ${order.customerPhone}</p>
          <p class="text-sm text-gray-400 mt-1">📍 ${order.customerAddress}</p>
          ${order.specialInstructions ? `<p class="text-xs text-[#f0c040] mt-2 bg-[rgba(212,160,23,0.1)] p-2 rounded">📝 ${order.specialInstructions}</p>` : ''}
        </div>
        
        <div class="border-t border-[rgba(255,255,255,0.1)] pt-3 mb-4 space-y-1">
          ${itemsHtml}
          <div class="flex justify-between font-bold pt-2 border-t border-[rgba(255,255,255,0.05)] mt-2">
            <span>Total</span>
            <span class="text-[#E65C00]">₹${Number(order.total).toFixed(0)}</span>
          </div>
        </div>
        
        <div class="flex items-center gap-3 border-t border-[rgba(230,92,0,0.2)] pt-4 mt-auto">
          <label class="text-xs text-gray-400 font-semibold uppercase">Update:</label>
          <select class="status-select flex-1" onchange="updateStatus('${id}', this.value)">
            <option value="Received" ${order.status === 'Received' ? 'selected' : ''}>Received</option>
            <option value="Preparing" ${order.status === 'Preparing' ? 'selected' : ''}>Preparing</option>
            <option value="Out for Delivery" ${order.status === 'Out for Delivery' ? 'selected' : ''}>Out for Delivery</option>
            <option value="Delivered" ${order.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
          </select>
        </div>
      </div>
    `;
  });
  
  grid.innerHTML = html;
  statActive.textContent = activeCount;
  statTotal.textContent = orders.length;
}

async function updateStatus(orderId, newStatus) {
  try {
    const res = await fetch(`/api/order/admin/${orderId}`, {
      method: "PATCH",
      headers: { 
        "Content-Type": "application/json",
        "x-admin-password": adminPassword
      },
      body: JSON.stringify({ status: newStatus })
    });
    
    const data = await res.json();
    if (data.success) {
      showToast("Order status updated!", "success");
      fetchOrders(); // Refresh grid
    } else {
      showToast("Failed to update status", "error");
    }
  } catch (err) {
    showToast("Error updating status", "error");
  }
}
