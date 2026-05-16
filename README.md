# 🥬 Smart Kitchen System

> A browser-based smart fridge inventory and expiry tracker built with **vanilla HTML, CSS, and JavaScript** using the **MVC architecture pattern**.

---

## 📸 Screenshots

### 🏠 Main Dashboard — Fridge Open with Inventory
![Main Dashboard](assets/screenshots/dashboard.png)

*Fridge open showing items with expiry status, Recipe Suggestions panel, Nutrition Balance cards, Kitchen Stats, and the expiry alert popup.*

---

### 🛒 Shopping List Modal
![Shopping List](assets/screenshots/shopping-list.png)

*Auto-generated shopping list showing items that are expired, expiring soon, or running low (qty ≤ 2) with color-coded badges.*

---

### 🛒 Shopping List — Full View
![Shopping List Full](assets/screenshots/shopping-list-full.png)

*Detailed shopping list with item images, type labels, status badges (Expiring / Low Stock), and Export CSV button.*

---

### 📊 Kitchen Stats — Empty Fridge View
![Kitchen Stats](assets/screenshots/kitchen-stats.png)

*Stats dashboard showing Total Units, Item Types, Expiring Soon, Expired, Ever Added, Removed, Waste Rate %, and Current Day counter.*

---

### 🥗 Fridge Open — Nutrition & Recipe View
![Nutrition Dashboard](assets/screenshots/nutrition-dashboard.png)

*Fridge open with items visible, Recipe Suggestions for expiring items, Nutrition Balance cards (Dairy, Veggies, Proteins, Grains), and Kitchen Stats.*

---

## ✨ Features

| Feature | Description |
|---|---|
| 🧊 **Fridge Animation** | 3D door open/close with inventory displayed inside |
| ➕ **Add Items** | Add multiple items at once with name, type, and quantity |
| 🗑️ **Delete Items** | Remove full item or partial quantity with confirmation popup |
| ⏰ **Expiry Tracking** | Days countdown per item — 1 day = 10 seconds (simulated) |
| 🔴 **Expiry Alerts** | Auto popup when an item expires — choose to remove or keep |
| 📋 **Recipe Suggestions** | Smart cooking tips for items expiring in 1 day |
| 🥗 **Nutrition Dashboard** | Visual food group balance (Dairy, Veggies, Fruits, Grains, Proteins, Beverages, Snacks) |
| 📊 **Kitchen Stats** | Total units, waste rate %, items added/removed/expired across sessions |
| 🛒 **Shopping List** | Auto-generated list of expired/expiring/low stock items |
| ⬇️ **CSV Export** | Download shopping list as a `.csv` file |
| 🔍 **Search & Filter** | Filter inventory by name, type, or expiry status |
| 🌙 **Dark / Light Mode** | Toggle with persistence via localStorage |
| 💾 **LocalStorage** | All data persists across page refreshes |
| 🍅 **Kitchen Background** | Warm layered gradient with tile pattern and food emoji watermark |
| 🔔 **Toast Notifications** | Smooth slide-in toasts replace all browser alerts |
| 📱 **Fully Responsive** | Works on desktop, tablet, and mobile |

---

## 🏗️ Project Structure

```
Smart Kitchen System/
│
├── index.html                    # View — pure HTML markup only
│
├── assets/
│   ├── css/
│   │   └── style.css             # All styles (responsive + dark mode + kitchen theme)
│   ├── images/                   # Food item images (33 items)
│   └── screenshots/              # Project screenshots for README
│
├── js/
│   ├── model.js                  # Model — AppState, constants, localStorage
│   ├── view.js                   # View — all DOM rendering functions
│   └── controller.js             # Controller — event handlers, business logic
│
├── kitchen.jpeg                  # Background image
├── door_close1.jpg               # Fridge door (closed)
├── fridge_in.jpeg                # Fridge interior
└── README.md
```

---

## 🧱 Architecture — MVC Pattern

```
┌─────────────┐     user events      ┌──────────────────┐
│             │ ──────────────────►  │                  │
│    VIEW     │                      │   CONTROLLER     │
│  (view.js)  │ ◄──────────────────  │ (controller.js)  │
│             │   render calls       │                  │
└─────────────┘                      └────────┬─────────┘
                                              │
                                    read/write state
                                              │
                                     ┌────────▼─────────┐
                                     │      MODEL       │
                                     │   (model.js)     │
                                     │  AppState + LS   │
                                     └──────────────────┘
```

### Layer Responsibilities

| Layer | File | Responsibility |
|---|---|---|
| **Model** | `model.js` | `AppState`, constants (`EXPIRY_DAYS`, `RECIPES`, `NUTRITION_MAP`), `saveState`, `loadState`, `createItem`. **Zero DOM access.** |
| **View** | `view.js` | All `render*`, `show*`, `hide*` functions. Reads `AppState` but never mutates it. **Zero business logic.** |
| **Controller** | `controller.js` | All `onclick` handlers, day tick loop, expiry logic. Mutates state, then calls view to re-render. |

---

## 🍽️ Supported Item Types & Expiry

| Type | Default Expiry | Example Items |
|---|---|---|
| Milk | 1 day | milk, curd, yogurt |
| Sprouts | 1 day | moong, matki |
| Cereal | 2 days | cereal, oats |
| Vegetable | 2 days | potato, tomato, carrot |
| Leafy Vegetable | 3 days | palak, fenugreek, coriander |
| Fruit | 3 days | mango, apple, banana |
| Snack | 4 days | bread, noodles, pasta |
| Cold Drinks | 4 days | sprite, maaza |
| Rice | 5 days | rice, pulao, jowar, bajra |

---

## 📊 Dashboard Panels

### Nutrition Balance
Maps every item to one of 7 food groups and shows total units per group:

| Group | Icon | Color |
|---|---|---|
| Dairy | 🥛 | Blue |
| Veggies | 🥦 | Green |
| Fruits | 🍎 | Orange |
| Grains | 🌾 | Yellow |
| Proteins | 💪 | Purple |
| Beverages | 🥤 | Sky Blue |
| Snacks | 🍿 | Pink |

### Kitchen Stats
| Stat | Description |
|---|---|
| Total Units | Sum of all item quantities currently in fridge |
| Item Types | Number of distinct items |
| Expiring Soon | Items with 1 day left |
| Expired | Items with 0 days left |
| Ever Added | Cumulative count across all sessions |
| Removed | Total units manually deleted |
| Waste Rate % | `(totalExpired / totalAdded) × 100` |
| Current Day | Simulated day counter |

### Shopping List Badges
| Badge | Meaning |
|---|---|
| 🟠 **Expiring** | Item has 1 day or less remaining |
| 🔴 **Expired** | Item has 0 days remaining |
| 🟣 **Low Stock** | Item quantity is ≤ 2 |

---

## 🚀 How to Run

This is a **pure HTML/CSS/JS project** — no build tools, no npm, no installation needed.

### Option 1 — VS Code / Kiro Live Server ✅ Recommended
1. Right-click `index.html` in the file explorer
2. Click **Open with Live Server**
3. Opens at `http://127.0.0.1:5500`

### Option 2 — Python HTTP Server
```bash
cd "Smart Kitchen System"
python -m http.server 8080
```
Open `http://localhost:8080` in your browser.

> ⚠️ **Do NOT** open `index.html` by double-clicking it. The browser blocks loading local JS files over the `file://` protocol, which will break the app.

---

## 🛠️ Tech Stack

| Technology | Usage |
|---|---|
| HTML5 | Semantic markup, no frameworks |
| CSS3 | Grid layout, CSS variables, animations, dark mode, glassmorphism |
| Vanilla JavaScript ES6+ | MVC logic, localStorage, DOM manipulation |
| Google Fonts — Inter | Clean modern typography |
| LocalStorage API | Persistent state across sessions |

---

## 📱 Responsive Breakpoints

| Screen Size | Layout |
|---|---|
| > 900px | Two-column grid — fridge left, dashboards right |
| ≤ 900px | Single column, centered, max-width 480px |
| ≤ 540px | Compact mobile — smaller fridge, stacked buttons |
| ≤ 360px | Full-width single-column buttons |

---

## 🔧 Key Implementation Details

- **Day simulation** — `setInterval` fires every 10 seconds = 1 simulated day
- **Expiry logic** — Each tick decrements `daysLeft` for all items; reaches 0 → triggers expiry alert popup
- **Pause system** — Timer pauses when any modal is open, resumes on close
- **Waste Rate** — `(totalExpired / totalAdded) × 100` tracked cumulatively via localStorage across sessions
- **Nutrition mapping** — Item name checked first, falls back to type for category assignment
- **Image resolution** — Specific item name checked first (`SPECIFIC_IMAGES`), falls back to type default (`DEFAULT_IMAGES`)
- **Skip first tick** — On first item add, one tick is skipped so day doesn't jump immediately from 1 to 2

---

## 👩‍💻 Author

**Palak Chandak**
- GitHub: [@palakchandak261](https://github.com/palakchandak261)
- Repo: [Smart-Fridge-System](https://github.com/palakchandak261/Smart-Fridge-System)

---

## 📄 License

This project is licensed under the terms of the [LICENSE](LICENSE) file.
