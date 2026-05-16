/**
 * controller.js — Smart Kitchen System
 * Responsible for: event handling, business logic, and coordinating Model ↔ View.
 */

'use strict';

// ── Initialisation ───────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
    // Restore persisted data
    loadState();

    // Apply saved theme
    const savedTheme = localStorage.getItem(StorageKeys.THEME);
    applyTheme(savedTheme === 'dark');

    // Restore timer if session was active
    if (AppState.started && AppState.inventory.length > 0) {
        updateDayCounter();
        AppState.dayInterval = setInterval(onDayTick, 10000);
        renderInventory();
    }
    renderStats();

    // Wire up the item-count input listener
    document.getElementById('itemCount').addEventListener('input', onItemCountInput);
});

// ── Theme ────────────────────────────────────────────────────────────────────

function toggleTheme() {
    const isDark = !document.body.classList.contains('dark-mode');
    applyTheme(isDark);
    localStorage.setItem(StorageKeys.THEME, isDark ? 'dark' : 'light');
}

// ── Fridge ───────────────────────────────────────────────────────────────────

function toggleFridge() {
    toggleFridgeDoor();
}

function viewInventory() {
    toggleFridgeDoor();
    renderInventory();
}

// ── Add Item ─────────────────────────────────────────────────────────────────

function addItem() {
    const remaining = MAX_ITEMS - AppState.inventory.length;
    if (remaining <= 0) {
        showToast('Fridge is full! Cannot add more items.', 'error');
        return;
    }
    AppState.paused = true;
    showAddItemModal();
}

function onItemCountInput() {
    const count     = parseInt(this.value);
    const remaining = MAX_ITEMS - AppState.inventory.length;

    if (count > remaining) {
        this.value = remaining;
        showToast(`You can add up to ${remaining} items.`, 'warning');
    }

    renderItemForms(parseInt(this.value), remaining);
}

function submitItems() {
    const count     = parseInt(document.getElementById('itemCount').value);
    const remaining = MAX_ITEMS - AppState.inventory.length;

    if (!count || count < 1 || count > remaining) {
        showToast(`Invalid number of items. You can add up to ${remaining} items.`, 'error');
        return;
    }

    const formsDiv   = document.getElementById('itemForms');
    const names      = formsDiv.querySelectorAll('.itemName');
    const types      = formsDiv.querySelectorAll('.itemType');
    const quantities = formsDiv.querySelectorAll('.itemQuantity');

    for (let i = 0; i < count; i++) {
        const name     = names[i].value.trim();
        const type     = types[i].value;
        const quantity = parseInt(quantities[i].value);

        if (name && type && quantity) {
            const item = createItem(name, type, quantity);
            AppState.inventory.push(item);
            recordStat('added', quantity);
            showToast(`${name} added successfully!`, 'success');
        }
    }

    // Start the day timer on first add
    if (!AppState.started && AppState.inventory.length > 0) {
        AppState.started    = true;
        AppState.currentDay = 1;
        updateDayCounter();
        AppState.dayInterval = setInterval(onDayTick, 10000);
        // Skip the first tick so day doesn't jump to 2 immediately
        AppState.skipNextDayIncrement = true;
    }

    saveState();
    renderInventory();
    closeModal();
}

// ── Delete Item ──────────────────────────────────────────────────────────────

function deleteItem() {
    if (AppState.inventory.length === 0) {
        showToast('No items to delete.', 'warning');
        return;
    }
    AppState.paused = true;
    showDeleteItemModal();
}

function submitDelete() {
    const name  = document.getElementById('deleteName').value.trim();
    const index = AppState.inventory.findIndex(item => item.name === name);

    if (index === -1) {
        showToast('Item not found.', 'error');
        return;
    }

    AppState.deleteIndex = index;
    const item = AppState.inventory[index];

    if (item.quantity > 1) {
        showQtyDeleteModal(item.name, item.quantity);
    } else {
        // Single unit — remove immediately
        const removed = AppState.inventory.splice(index, 1)[0];
        recordStat('removed', removed.quantity);
        showToast(`${removed.name} removed.`, 'info');
        saveState();
        renderInventory();
        closeModal();
    }
}

function confirmQuantityDelete() {
    const qty  = parseInt(document.getElementById('qtyToDeleteInput').value);
    const item = AppState.inventory[AppState.deleteIndex];

    if (isNaN(qty) || qty <= 0) {
        showToast('Please enter a valid quantity.', 'error');
        return;
    }

    if (qty > item.quantity) {
        showToast('You cannot delete more than available quantity.', 'error');
        return;
    }

    item.quantity -= qty;
    recordStat('removed', qty);
    showToast(`Deleted ${qty} of ${item.name}.`, 'success');

    if (item.quantity === 0) {
        AppState.inventory.splice(AppState.deleteIndex, 1);
        showToast(`${item.name} completely removed.`, 'info');
    }

    hideQtyDeleteModal();
    closeModal();              // resets paused = false
    saveState();
    renderInventory();
}

function closeQtyDeleteModal() {
    hideQtyDeleteModal();
    AppState.paused = false;   // ← fix: always unpause when closing this modal
}

// ── Modal Helpers ────────────────────────────────────────────────────────────

function closeModal() {
    hideAddItemModal();
    hideDeleteItemModal();
    hideQtyDeleteModal();      // ← also close qty modal if open
    AppState.paused = false;
}

// ── Day Tick ─────────────────────────────────────────────────────────────────

function onDayTick() {
    if (AppState.stopProgram || AppState.paused) return;

    if (AppState.skipNextDayIncrement) {
        AppState.skipNextDayIncrement = false;
        return;
    }

    AppState.currentDay++;
    updateDayCounter();

    AppState.inventory.forEach(item => {
        if (!item.expired && item.daysLeft > 0) {
            item.daysLeft--;
            if (item.daysLeft === 0) {
                item.expired = true;
                AppState.expiringItems.push(item);
                recordStat('expired');
            }
        }
    });

    saveState();
    renderInventory();

    if (AppState.expiringItems.length > 0) {
        const expiredItem = AppState.expiringItems.shift();
        AppState.currentExpiredItem = expiredItem;
        showExpiryAlert(expiredItem.name);
        AppState.paused = true;
    }
}

// ── Expiry Handling ──────────────────────────────────────────────────────────

function handleExpiry(shouldRemove) {
    hideExpiryAlert();

    if (shouldRemove && AppState.currentExpiredItem) {
        const index = AppState.inventory.findIndex(
            i => i.name === AppState.currentExpiredItem.name
        );
        if (index !== -1) {
            AppState.inventory.splice(index, 1);
            recordStat('removed');
            showToast(`${AppState.currentExpiredItem.name} removed.`, 'info');
        }
    }

    AppState.currentExpiredItem = null;
    AppState.paused             = false;
    saveState();
    renderInventory();
}

// ── Shopping List ────────────────────────────────────────────────────────────

function openShoppingList() {
    showShoppingModal();
}

function closeShoppingModal() {
    hideShoppingModal();
}

function exportShoppingCSV() {
    const candidates = AppState.inventory.filter(item =>
        item.expired || item.daysLeft <= 1 || item.quantity <= 2
    );

    if (candidates.length === 0) {
        showToast('Nothing to export!', 'warning');
        return;
    }

    const rows = [['Name', 'Type', 'Quantity', 'Days Left', 'Status']];
    candidates.forEach(item => {
        let status = item.quantity <= 2 ? 'Low Stock' : '';
        if (item.expired)            status = 'Expired';
        else if (item.daysLeft <= 1) status = 'Expiring Soon';
        rows.push([item.name, item.type, item.quantity, item.daysLeft, status]);
    });

    const csv  = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a    = document.createElement('a');
    a.href     = URL.createObjectURL(blob);
    a.download = `shopping_list_day${AppState.currentDay}.csv`;
    a.click();
}

// ── Stop System ──────────────────────────────────────────────────────────────

function stopSystem() {
    AppState.stopProgram = true;
    if (AppState.dayInterval) clearInterval(AppState.dayInterval);
    renderStopScreen();
}
