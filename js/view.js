/**
 * view.js — Smart Kitchen System
 * Responsible for: all DOM reads/writes and UI rendering.
 * Never modifies AppState directly — only reads it and updates the DOM.
 */

'use strict';

// ── Inventory ────────────────────────────────────────────────────────────────

function renderInventory() {
    const inventoryDiv = document.getElementById('inventory');
    const searchVal    = (document.getElementById('searchInput')?.value  || '').toLowerCase();
    const filterType   = (document.getElementById('filterType')?.value   || '');
    const filterStatus = (document.getElementById('filterStatus')?.value || '');

    let items = AppState.inventory;

    if (searchVal)                    items = items.filter(i => i.name.toLowerCase().includes(searchVal));
    if (filterType)                   items = items.filter(i => i.type === filterType);
    if (filterStatus === 'expired')   items = items.filter(i => i.daysLeft === 0);
    else if (filterStatus === 'expiring') items = items.filter(i => i.daysLeft === 1 && !i.expired);
    else if (filterStatus === 'fresh')    items = items.filter(i => i.daysLeft > 1);

    if (items.length === 0) {
        inventoryDiv.innerHTML =
            '<p style="width:100%;text-align:center;font-size:0.8rem;">(No items match)</p>';
    } else {
        inventoryDiv.innerHTML = items.map(item => {
            const statusClass = item.daysLeft === 0 ? 'expired'
                              : item.daysLeft === 1 ? 'expiring' : '';
            return `
                <div class="item-box ${statusClass}">
                    <img src="${item.image}" alt="${item.name}">
                    <div class="name">${item.name}</div>
                    <div class="details">
                        ${item.type}<br>
                        Qty: ${item.quantity}<br>
                        Days: ${item.daysLeft}
                    </div>
                </div>`;
        }).join('');
    }

    renderRecipes();
    renderNutritionDashboard();
    renderStats();
}

// ── Recipe Suggestions ───────────────────────────────────────────────────────

function renderRecipes() {
    const recipesDiv = document.getElementById('recipes');
    const recipeList = document.getElementById('recipeList');

    const suggestions = AppState.inventory
        .filter(item => item.daysLeft === 1)
        .map(item => ({ name: item.name, tip: getRecipeSuggestion(item.type) }));

    if (suggestions.length > 0) {
        recipesDiv.style.display = 'block';
        recipeList.innerHTML = suggestions.map(s =>
            `<div class="recipe-item">
                <span>💡</span>
                <span><strong>${s.name}:</strong> ${s.tip}</span>
            </div>`
        ).join('');
    } else {
        recipesDiv.style.display = 'none';
    }
}

// ── Nutrition Dashboard ──────────────────────────────────────────────────────

function renderNutritionDashboard() {
    const dash = document.getElementById('nutritionDashboard');
    const grid = document.getElementById('nutritionGrid');

    if (AppState.inventory.length === 0) {
        dash.style.display = 'none';
        return;
    }

    const counts = {};
    AppState.inventory.forEach(item => {
        const cat = NUTRITION_MAP[item.name.toLowerCase()]
                 || NUTRITION_MAP[item.type]
                 || 'snack';
        counts[cat] = (counts[cat] || 0) + item.quantity;
    });

    grid.innerHTML = Object.entries(counts).map(([cat, qty]) => {
        const m = NUTRITION_META[cat] || { label: cat, icon: '🍽️', cls: 'nut-snack' };
        return `
            <div class="nutrition-card ${m.cls}">
                <span class="nut-icon">${m.icon}</span>
                <div class="nut-label">${m.label}</div>
                <div class="nut-count">${qty}</div>
                <div class="nut-unit">units</div>
            </div>`;
    }).join('');

    dash.style.display = 'block';
}

// ── Stats Dashboard ──────────────────────────────────────────────────────────

function renderStats() {
    const s          = getStats();
    const total      = AppState.inventory.reduce((a, i) => a + i.quantity, 0);
    const expiring   = AppState.inventory.filter(i => i.daysLeft === 1).length;
    const expired    = AppState.inventory.filter(i => i.daysLeft === 0).length;
    const wasteScore = s.totalAdded > 0
        ? Math.round((s.totalExpired / s.totalAdded) * 100) : 0;
    const wasteColor = wasteScore > 30 ? '#ef4444' : '#10b981';

    document.getElementById('statsGrid').innerHTML = `
        <div class="stat-card">
            <div class="stat-val">${total}</div>
            <div class="stat-lbl">Total Units</div>
        </div>
        <div class="stat-card">
            <div class="stat-val">${AppState.inventory.length}</div>
            <div class="stat-lbl">Item Types</div>
        </div>
        <div class="stat-card">
            <div class="stat-val" style="color:#f59e0b">${expiring}</div>
            <div class="stat-lbl">Expiring Soon</div>
        </div>
        <div class="stat-card">
            <div class="stat-val" style="color:#ef4444">${expired}</div>
            <div class="stat-lbl">Expired</div>
        </div>
        <div class="stat-card">
            <div class="stat-val">${s.totalAdded}</div>
            <div class="stat-lbl">Ever Added</div>
        </div>
        <div class="stat-card">
            <div class="stat-val">${s.totalRemoved}</div>
            <div class="stat-lbl">Removed</div>
        </div>
        <div class="stat-card">
            <div class="stat-val" style="color:${wasteColor}">${wasteScore}%</div>
            <div class="stat-lbl">Waste Rate</div>
        </div>
        <div class="stat-card">
            <div class="stat-val">${AppState.currentDay}</div>
            <div class="stat-lbl">Current Day</div>
        </div>`;
}

// ── Day Counter ──────────────────────────────────────────────────────────────

function updateDayCounter() {
    document.getElementById('dayCounter').textContent =
        `Day ${AppState.currentDay} \u00b7 1 day = 10 s`;
}

// ── Fridge Door ──────────────────────────────────────────────────────────────

function toggleFridgeDoor() {
    const door   = document.getElementById('fridgeDoor');
    const isOpen = door.classList.toggle('open');
    const bar    = document.getElementById('searchBar');

    bar.style.display = isOpen ? 'flex' : 'none';

    if (!isOpen) {
        const si = document.getElementById('searchInput');
        const ft = document.getElementById('filterType');
        const fs = document.getElementById('filterStatus');
        if (si) si.value = '';
        if (ft) ft.value = '';
        if (fs) fs.value = '';
    }
}

// ── Add Item Modal ───────────────────────────────────────────────────────────

function showAddItemModal() {
    const remaining = MAX_ITEMS - AppState.inventory.length;
    document.getElementById('remainingSlots').textContent = `Remaining slots: ${remaining}`;
    document.getElementById('itemCount').value            = '';
    document.getElementById('itemForms').innerHTML        = '';
    document.getElementById('addItemModal').style.display = 'flex';
}

function renderItemForms(count, remaining) {
    const formsDiv = document.getElementById('itemForms');
    formsDiv.innerHTML = '';
    for (let i = 0; i < Math.min(count || 0, remaining); i++) {
        formsDiv.innerHTML += `
            <h3>Item ${i + 1}</h3>
            <input type="text" placeholder="Name" class="itemName">
            <select class="itemType">
                <option value="">Select Type</option>
                ${ITEM_TYPES.map(t => `<option value="${t}">${t}</option>`).join('')}
            </select>
            <input type="number" placeholder="Quantity" class="itemQuantity" min="1">`;
    }
}

function hideAddItemModal() {
    document.getElementById('addItemModal').style.display = 'none';
}

// ── Delete Item Modal ────────────────────────────────────────────────────────

function showDeleteItemModal() {
    document.getElementById('deleteName').value             = '';
    document.getElementById('deleteItemModal').style.display = 'flex';
}

function hideDeleteItemModal() {
    document.getElementById('deleteItemModal').style.display = 'none';
}

// ── Quantity Delete Modal ────────────────────────────────────────────────────

function showQtyDeleteModal(itemName, itemQty) {
    document.getElementById('qtyDeleteMessage').textContent =
        `There are ${itemQty} quantities of "${itemName}". Enter how many to delete:`;
    document.getElementById('qtyToDeleteInput').value       = '';
    document.getElementById('qtyDeleteModal').style.display = 'flex';
}

function hideQtyDeleteModal() {
    document.getElementById('qtyDeleteModal').style.display = 'none';
}

// ── Expiry Alert ─────────────────────────────────────────────────────────────

function showExpiryAlert(itemName) {
    document.getElementById('expiryMessage').textContent =
        `⚠️ ${itemName} has expired! Remove it or keep it temporarily?`;
    document.getElementById('expiryAlert').style.display = 'block';
}

function hideExpiryAlert() {
    document.getElementById('expiryAlert').style.display = 'none';
}

// ── Shopping List Modal ──────────────────────────────────────────────────────

function renderShoppingList() {
    const list       = document.getElementById('shopList');
    const candidates = AppState.inventory.filter(item =>
        item.expired || item.daysLeft <= 1 || item.quantity <= 2
    );

    if (candidates.length === 0) {
        list.innerHTML = '<li class="shop-empty">✅ Everything looks stocked and fresh!</li>';
        return;
    }

    list.innerHTML = candidates.map(item => {
        let badgeClass = 'low', badgeText = 'Low Stock';
        if (item.expired)            { badgeClass = 'expired';  badgeText = 'Expired';  }
        else if (item.daysLeft <= 1) { badgeClass = 'expiring'; badgeText = 'Expiring'; }

        return `
            <li>
                <img src="${item.image}"
                     style="width:28px;height:28px;border-radius:4px;object-fit:cover;" alt="">
                <span style="flex:1;font-weight:600;">${item.name}</span>
                <span style="color:#6b7280;font-size:0.8rem;">${item.type}</span>
                <span class="badge ${badgeClass}">${badgeText}</span>
            </li>`;
    }).join('');
}

function showShoppingModal() {
    renderShoppingList();
    document.getElementById('shoppingModal').style.display = 'flex';
}

function hideShoppingModal() {
    document.getElementById('shoppingModal').style.display = 'none';
}

// ── Toast Notifications ──────────────────────────────────────────────────────

function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const icons     = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
    const toast     = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// ── Theme ────────────────────────────────────────────────────────────────────

function applyTheme(isDark) {
    document.body.classList.toggle('dark-mode', isDark);
    document.getElementById('themeToggle').textContent = isDark ? '☀️ Light' : '🌙 Dark';
}

// ── Stop Screen ──────────────────────────────────────────────────────────────

function renderStopScreen() {
    document.body.innerHTML = `
        <div style="
            display:flex; flex-direction:column; justify-content:center;
            align-items:center; text-align:center; height:100vh; width:100vw;
            background: radial-gradient(circle at top, #0f2027, #203a43, #2c5364);
            font-family: 'Poppins', sans-serif; color:#fff;
            overflow:hidden; position:relative;">
            <div style="
                backdrop-filter:blur(10px);
                background:rgba(255,255,255,0.05);
                border-radius:20px; padding:40px 60px;
                box-shadow:0 0 20px rgba(0,255,255,0.3);
                text-align:center; animation:fadeIn 2s ease-in-out;">
                <div style="font-size:64px;margin-bottom:20px;
                    text-shadow:0 0 20px #00fff0,0 0 30px #00bfff;
                    animation:float 3s ease-in-out infinite alternate;">
                    🍳🥗🍰🥘🍲
                </div>
                <div style="font-size:48px;font-weight:700;color:#00fff0;
                    text-shadow:0 0 10px #00fff0,0 0 20px #00bfff;">
                    👋 Smart Kitchen System<br>Closed Successfully
                </div>
                <div style="font-size:64px;margin-top:20px;
                    text-shadow:0 0 20px #00fff0,0 0 30px #00bfff;
                    animation:float 3s ease-in-out infinite alternate-reverse;">
                    🍳🥗🍰🥘🍲
                </div>
            </div>
            <style>
                @keyframes fadeIn { from{opacity:0;transform:scale(0.8)} to{opacity:1;transform:scale(1)} }
                @keyframes float  { 0%{transform:translateY(0)} 100%{transform:translateY(-15px)} }
                @keyframes fall   {
                    0%  {transform:translateY(-20px) translateX(0);opacity:1}
                    100%{transform:translateY(900px) translateX(60px);opacity:0}
                }
                .shine {
                    position:absolute; top:-20px; width:10px; height:10px;
                    background:radial-gradient(circle,#00fff0 40%,transparent 50%);
                    border-radius:50%;
                    box-shadow:0 0 12px #00fff0,0 0 20px #00bfff;
                    animation:fall linear infinite;
                }
            </style>
        </div>`;

    for (let i = 0; i < 60; i++) {
        const shine = document.createElement('div');
        shine.className = 'shine';
        shine.style.left              = Math.random() * window.innerWidth + 'px';
        shine.style.animationDuration = (1.5 + Math.random() * 2) + 's';
        shine.style.opacity           = 0.5 + Math.random() * 0.5;
        shine.style.width             = (6 + Math.random() * 6) + 'px';
        shine.style.height            = shine.style.width;
        document.body.appendChild(shine);
    }
}
