/**
 * model.js — Smart Kitchen System
 * Responsible for: application state, constants, and localStorage persistence.
 */

'use strict';

// ── Constants ────────────────────────────────────────────────────────────────

const MAX_ITEMS = 20;

const ITEM_TYPES = [
    'milk', 'vegetable', 'leafy_vegetable', 'fruit',
    'rice', 'snack', 'cold_drinks', 'cereal', 'sprouts'
];

const EXPIRY_DAYS = {
    milk: 1, vegetable: 2, fruit: 3, rice: 5,
    snack: 4, cold_drinks: 4, leafy_vegetable: 3, cereal: 2, sprouts: 1
};

const RECIPES = {
    milk:             'Use milk in pudding or coffee.',
    vegetable:        'Use vegetables in soup or curry.',
    fruit:            'Make fruit salad or smoothie.',
    rice:             'Make fried rice or pulao.',
    snack:            'Enjoy snacks with tea or chutney.',
    cold_drinks:      'Serve cold drink chilled with snacks.',
    leafy_vegetable:  'Make curry or use in salad.',
    cereal:           'You have not used cereals yet.',
    sprouts:          'Make curry to serve with chapati/roti, or eat with spices.'
};

/** Maps item type → default image path */
const DEFAULT_IMAGES = {
    milk:            'assets/images/milk.jpg',
    vegetable:       'assets/images/vegetables.jpg',
    fruit:           'assets/images/fruits.jpeg',
    rice:            'assets/images/rice.jpg',
    snack:           'assets/images/snacks.jpg',
    cold_drinks:     'assets/images/cold_drinks.jpeg',
    leafy_vegetable: 'assets/images/leafy_vegetable.jpeg',
    cereal:          'assets/images/cereal.jpeg',
    sprouts:         'assets/images/sprouts.jpeg'
};

/** Maps specific item name → image path */
const SPECIFIC_IMAGES = {
    bread:       'assets/images/bread.jpg',
    butter:      'assets/images/butter.jpg',
    carrot:      'assets/images/carrot.jpg',
    cheese:      'assets/images/cheese.jpg',
    cold_drinks: 'assets/images/cold_drinks.jpeg',
    curd:        'assets/images/curd.jpg',
    milk:        'assets/images/milk.jpg',
    noodles:     'assets/images/noodles.jpg',
    pasta:       'assets/images/pasta.jpg',
    potato:      'assets/images/potato.jpg',
    rice:        'assets/images/rice.jpg',
    snacks:      'assets/images/snacks.jpg',
    tomato:      'assets/images/tomato.jpg',
    yogurt:      'assets/images/yogurt.jpg',
    palak:       'assets/images/palak.jpeg',
    jowar:       'assets/images/jowar.jpeg',
    bajra:       'assets/images/bajra.jpeg',
    toor_dal:    'assets/images/toor_dal.jpeg',
    coriander:   'assets/images/coriander.jpeg',
    matki:       'assets/images/matki.jpeg',
    sprite:      'assets/images/sprite.jpeg',
    maaza:       'assets/images/maaza.jpeg',
    mango:       'assets/images/mango.jpg',
    apple:       'assets/images/apple.jpg',
    strawberry:  'assets/images/strawberry.jpg',
    watermelon:  'assets/images/watermelon.jpg',
    pineapple:   'assets/images/pineapple.jpg',
    banana:      'assets/images/banana.jpg'
};

/** Maps item name/type → nutrition category */
const NUTRITION_MAP = {
    milk: 'dairy', curd: 'dairy', yogurt: 'dairy', cheese: 'dairy', butter: 'dairy',
    vegetable: 'veggie', leafy_vegetable: 'veggie',
    fruit: 'fruit',
    rice: 'grain', cereal: 'grain', bread: 'grain', noodles: 'grain',
    pasta: 'grain', jowar: 'grain', bajra: 'grain',
    sprouts: 'protein', toor_dal: 'protein', matki: 'protein',
    snack: 'snack',
    cold_drinks: 'beverage'
};

/** Display metadata for each nutrition category */
const NUTRITION_META = {
    dairy:    { label: 'Dairy',     icon: '🥛', cls: 'nut-dairy'    },
    veggie:   { label: 'Veggies',   icon: '🥦', cls: 'nut-veggie'   },
    fruit:    { label: 'Fruits',    icon: '🍎', cls: 'nut-fruit'    },
    grain:    { label: 'Grains',    icon: '🌾', cls: 'nut-grain'    },
    protein:  { label: 'Proteins',  icon: '💪', cls: 'nut-protein'  },
    beverage: { label: 'Beverages', icon: '🥤', cls: 'nut-beverage' },
    snack:    { label: 'Snacks',    icon: '🍿', cls: 'nut-snack'    }
};

// ── Application State ────────────────────────────────────────────────────────

const AppState = {
    inventory:            [],
    currentDay:           0,
    started:              false,
    stopProgram:          false,
    paused:               false,
    skipNextDayIncrement: false,
    dayInterval:          null,
    expiringItems:        [],
    deleteIndex:          -1,
    currentExpiredItem:   null
};

// ── LocalStorage ─────────────────────────────────────────────────────────────

const StorageKeys = {
    INVENTORY:  'sks_inventory',
    CURRENT_DAY:'sks_currentDay',
    STARTED:    'sks_started',
    STATS:      'sks_stats',
    THEME:      'sks_theme'
};

function saveState() {
    localStorage.setItem(StorageKeys.INVENTORY,   JSON.stringify(AppState.inventory));
    localStorage.setItem(StorageKeys.CURRENT_DAY, AppState.currentDay);
    localStorage.setItem(StorageKeys.STARTED,     AppState.started);
}

function loadState() {
    const inv     = localStorage.getItem(StorageKeys.INVENTORY);
    const day     = localStorage.getItem(StorageKeys.CURRENT_DAY);
    const started = localStorage.getItem(StorageKeys.STARTED);
    if (inv)     AppState.inventory   = JSON.parse(inv);
    if (day)     AppState.currentDay  = parseInt(day);
    if (started) AppState.started     = started === 'true';
}

// ── Stats ────────────────────────────────────────────────────────────────────

function getStats() {
    return JSON.parse(
        localStorage.getItem(StorageKeys.STATS) ||
        '{"totalAdded":0,"totalRemoved":0,"totalExpired":0}'
    );
}

function saveStats(stats) {
    localStorage.setItem(StorageKeys.STATS, JSON.stringify(stats));
}

function recordStat(event, count = 1) {
    const s = getStats();
    if (event === 'added')   s.totalAdded   += count;
    if (event === 'removed') s.totalRemoved += count;
    if (event === 'expired') s.totalExpired += count;
    saveStats(s);
}

// ── Item Helpers ─────────────────────────────────────────────────────────────

function getExpiryDays(type) {
    return EXPIRY_DAYS[type] || 3;
}

function getRecipeSuggestion(type) {
    return RECIPES[type] || 'Try making a quick recipe before it expires!';
}

function getItemImage(name, type) {
    return SPECIFIC_IMAGES[name.toLowerCase()]
        || DEFAULT_IMAGES[type]
        || 'https://via.placeholder.com/100x100/ffffff/000000?text=Item';
}

function createItem(name, type, quantity) {
    return {
        name,
        type,
        quantity,
        daysLeft: getExpiryDays(type),
        expired:  false,
        image:    getItemImage(name, type)
    };
}
