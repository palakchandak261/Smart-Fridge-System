# 🥬 Smart Kitchen System

A browser-based smart fridge inventory and expiry tracker built with vanilla HTML, CSS, and JavaScript using the **MVC architecture pattern**.

---

## 🌐 Live Demo

> Open `index.html` via a local server (see [How to Run](#-how-to-run))

---

## 📸 Features

| Feature | Description |
|---|---|
| 🧊 **Fridge Animation** | 3D door open/close with inventory view inside |
| ➕ **Add Items** | Add multiple items with name, type, and quantity |
| 🗑️ **Delete Items** | Remove full item or partial quantity |
| ⏰ **Expiry Tracking** | Days countdown per item — 1 day = 10 seconds (simulated) |
| 🔴 **Expiry Alerts** | Auto popup when an item expires — remove or keep |
| 📋 **Recipe Suggestions** | Smart tips for items expiring soon |
| 🥗 **Nutrition Dashboard** | Visual food group balance (dairy, grains, proteins, etc.) |
| 📊 **Kitchen Stats** | Total units, waste rate %, items added/removed/expired |
| 🛒 **Shopping List** | Auto-generated list of expired/low stock items |
| ⬇️ **CSV Export** | Download shopping list as a `.csv` file |
| 🔍 **Search & Filter** | Filter inventory by name, type, or expiry status |
| 🌙 **Dark / Light Mode** | Toggle with persistence via localStorage |
| 💾 **LocalStorage** | All data persists across page refreshes |
| 🍅 **Kitchen Background** | Warm layered gradient with tile pattern and food watermark |
| 🔔 **Toast Notifications** | Smooth slide-in toasts replace all browser alerts |
| 📱 **Fully Responsive** | Works on desktop, tablet, and mobile |

---

## 🏗️ Project Structure

```
Smart Kitchen System/
│
├── index.html                  # View — pure HTML markup only
│
├── assets/
│   ├── css/
│   │   └── style.css           # All styles (responsive + dark mode)
│   └── images/                 # Food item images (33 items)
│
├── js/
│   ├── model.js                # Model — state, constants, localStorage
│   ├── view.js                 # View — all DOM rendering functions
│   └── controller.js           # Controller — event handlers, business logic
│
├── kitchen.jpeg                # Background image
├── door_close1.jpg             # Fridge door (closed)
├── fridge_in.jpeg              # Fridge interior
└── images/                     # Legacy image folder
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

- **`model.js`** — Owns `AppState`, all constants (`EXPIRY_DAYS`, `RECIPES`, `NUTRITION_MAP`), localStorage helpers (`saveState`, `loadState`), and item factory (`createItem`). Zero DOM access.
- **`view.js`** — Every `render*`, `show*`, `hide*` function. Reads `AppState` but never mutates it. Zero business logic.
- **`controller.js`** — All `onclick` handlers, the day tick loop, expiry logic. Mutates state via model functions, then calls view functions to re-render.

---

## 🍽️ Supported Item Types

| Type | Default Expiry |
|---|---|
| Milk | 1 day |
| Sprouts | 1 day |
| Cereal | 2 days |
| Vegetable | 2 days |
| Leafy Vegetable | 3 days |
| Fruit | 3 days |
| Snack | 4 days |
| Cold Drinks | 4 days |
| Rice | 5 days |

---

## 🚀 How to Run

This is a pure HTML/CSS/JS project — **no build tools or npm needed**.

### Option 1 — VS Code / Kiro Live Server (Recommended)
1. Right-click `index.html` in the file explorer
2. Click **Open with Live Server**
3. Opens at `http://127.0.0.1:5500`

### Option 2 — Python HTTP Server
```bash
cd "Smart Kitchen System"
python -m http.server 8080
```
Then open `http://localhost:8080`

> ⚠️ **Do not** open `index.html` by double-clicking — the browser will block local JS file loading over `file://` protocol.

---

## 🛠️ Tech Stack

| Technology | Usage |
|---|---|
| HTML5 | Semantic markup |
| CSS3 | Responsive layout, CSS variables, animations, dark mode |
| Vanilla JavaScript (ES6+) | MVC logic, localStorage, DOM manipulation |
| Google Fonts (Inter) | Typography |
| LocalStorage API | Data persistence |

---

## 📱 Responsive Breakpoints

| Breakpoint | Layout |
|---|---|
| > 900px | Two-column grid (fridge left, dashboards right) |
| ≤ 900px | Single column, centered |
| ≤ 540px | Compact mobile layout, stacked buttons |
| ≤ 360px | Full-width single column buttons |

---

## 🔧 Key Implementation Details

- **Day simulation** — `setInterval` fires every 10 seconds = 1 simulated day
- **Expiry logic** — Each tick decrements `daysLeft` for all items; hits 0 → triggers expiry alert
- **Waste Rate** — `(totalExpired / totalAdded) × 100` tracked across sessions via localStorage
- **Nutrition mapping** — Items mapped to 7 food groups (dairy, veggie, fruit, grain, protein, beverage, snack)
- **Image resolution** — Specific item name checked first, falls back to type default image

---

## 👩‍💻 Author

**Palak Chandak**
- GitHub: [@palakchandak261](https://github.com/palakchandak261)

---

## 📄 License

This project is licensed under the terms of the [LICENSE](LICENSE) file.
