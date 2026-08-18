// ============================================
// TOGO Seed Data — Realistic Demo Data
// ============================================

export function generateSeedData() {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today); yesterday.setDate(yesterday.getDate() - 1);

  function hoursAgo(h, m = 0) {
    const d = new Date(now);
    d.setHours(d.getHours() - h, d.getMinutes() - m);
    return d.toISOString();
  }

  function daysAgo(d, h = 10) {
    const dt = new Date(today);
    dt.setDate(dt.getDate() - d);
    dt.setHours(h, Math.floor(Math.random() * 60));
    return dt.toISOString();
  }

  function todayAt(h, m = 0) {
    const d = new Date(today);
    d.setHours(h, m);
    return d.toISOString();
  }

  // ---- Categories ----
  const categories = [
    { id: 'cat_electronics', name: 'Electronics', icon: 'smartphone', createdAt: daysAgo(90), archived: false },
    { id: 'cat_laptops', name: 'Laptops', icon: 'laptop', createdAt: daysAgo(90), archived: false },
    { id: 'cat_accessories', name: 'Accessories', icon: 'headphones', createdAt: daysAgo(90), archived: false },
    { id: 'cat_clothes', name: 'Clothes', icon: 'shirt', createdAt: daysAgo(85), archived: false },
    { id: 'cat_home', name: 'Home Appliances', icon: 'home', createdAt: daysAgo(80), archived: false },
    { id: 'cat_footwear', name: 'Footwear', icon: 'footprints', createdAt: daysAgo(75), archived: false },
    { id: 'cat_others', name: 'Others', icon: 'package', createdAt: daysAgo(90), archived: false }
  ];

  // ---- Brands ----
  const brands = [
    { id: 'br_apple', name: 'Apple', categoryIds: ['cat_electronics', 'cat_accessories', 'cat_laptops'], createdAt: daysAgo(90), archived: false },
    { id: 'br_samsung', name: 'Samsung', categoryIds: ['cat_electronics', 'cat_accessories'], createdAt: daysAgo(90), archived: false },
    { id: 'br_sony', name: 'Sony', categoryIds: ['cat_electronics', 'cat_accessories'], createdAt: daysAgo(88), archived: false },
    { id: 'br_lenovo', name: 'Lenovo', categoryIds: ['cat_laptops'], createdAt: daysAgo(85), archived: false },
    { id: 'br_hp', name: 'HP', categoryIds: ['cat_laptops'], createdAt: daysAgo(85), archived: false },
    { id: 'br_dell', name: 'Dell', categoryIds: ['cat_laptops'], createdAt: daysAgo(85), archived: false },
    { id: 'br_nike', name: 'Nike', categoryIds: ['cat_clothes', 'cat_footwear'], createdAt: daysAgo(80), archived: false },
    { id: 'br_adidas', name: 'Adidas', categoryIds: ['cat_clothes', 'cat_footwear'], createdAt: daysAgo(78), archived: false },
    { id: 'br_puma', name: 'Puma', categoryIds: ['cat_footwear'], createdAt: daysAgo(76), archived: false },
    { id: 'br_bosch', name: 'Bosch', categoryIds: ['cat_home'], createdAt: daysAgo(70), archived: false },
    { id: 'br_dyson', name: 'Dyson', categoryIds: ['cat_home'], createdAt: daysAgo(68), archived: false },
    { id: 'br_jbl', name: 'JBL', categoryIds: ['cat_accessories'], createdAt: daysAgo(65), archived: false }
  ];

  // ---- Products ----
  const products = [
    // Electronics
    { id: 'prod_iphone15', name: 'iPhone 15 Pro', brandId: 'br_apple', categoryId: 'cat_electronics', image: '/images/products/iphone15.png', price: 134900, quantity: 24, minStock: 10, location: { zone: 'A', rack: '01', shelf: '03' }, createdAt: daysAgo(60), updatedAt: hoursAgo(2), archived: false },
    { id: 'prod_galaxy_s24', name: 'Galaxy S24 Ultra', brandId: 'br_samsung', categoryId: 'cat_electronics', image: '/images/products/galaxy_s24.webp', price: 129999, quantity: 18, minStock: 8, location: { zone: 'A', rack: '01', shelf: '05' }, createdAt: daysAgo(55), updatedAt: hoursAgo(4), archived: false },
    { id: 'prod_pixel8', name: 'Pixel 8 Pro', brandId: 'br_samsung', categoryId: 'cat_electronics', image: '/images/products/pixel8.webp', price: 106999, quantity: 12, minStock: 5, location: { zone: 'A', rack: '02', shelf: '01' }, createdAt: daysAgo(45), updatedAt: daysAgo(1), archived: false },

    // Accessories
    { id: 'prod_airpods', name: 'AirPods Pro', brandId: 'br_apple', categoryId: 'cat_accessories', image: '/images/products/airpods.png', price: 24900, quantity: 8, minStock: 15, location: { zone: 'A', rack: '04', shelf: '12' }, createdAt: daysAgo(60), updatedAt: hoursAgo(1), archived: false },
    { id: 'prod_galaxy_buds', name: 'Galaxy Buds3 Pro', brandId: 'br_samsung', categoryId: 'cat_accessories', image: '/images/products/galaxy_buds.webp', price: 18999, quantity: 22, minStock: 10, location: { zone: 'A', rack: '04', shelf: '14' }, createdAt: daysAgo(50), updatedAt: hoursAgo(3), archived: false },
    { id: 'prod_sony_wh', name: 'WH-1000XM5', brandId: 'br_sony', categoryId: 'cat_accessories', image: '/images/products/sony_wh1000.webp', price: 29990, quantity: 6, minStock: 10, location: { zone: 'A', rack: '05', shelf: '02' }, createdAt: daysAgo(48), updatedAt: hoursAgo(5), archived: false },
    { id: 'prod_jbl_flip', name: 'JBL Flip 6', brandId: 'br_jbl', categoryId: 'cat_accessories', image: '/images/products/jbl_flip.webp', price: 10999, quantity: 32, minStock: 8, location: { zone: 'B', rack: '01', shelf: '06' }, createdAt: daysAgo(40), updatedAt: daysAgo(2), archived: false },

    // Laptops
    { id: 'prod_thinkpad', name: 'ThinkPad T14s', brandId: 'br_lenovo', categoryId: 'cat_laptops', image: '/images/products/thinkpad.webp', price: 114990, quantity: 14, minStock: 5, location: { zone: 'B', rack: '02', shelf: '01' }, createdAt: daysAgo(55), updatedAt: hoursAgo(3), archived: false },
    { id: 'prod_ideapad', name: 'IdeaPad Slim 5', brandId: 'br_lenovo', categoryId: 'cat_laptops', image: '/images/products/ideapad.webp', price: 64990, quantity: 20, minStock: 8, location: { zone: 'B', rack: '02', shelf: '03' }, createdAt: daysAgo(50), updatedAt: daysAgo(1), archived: false },
    { id: 'prod_hp_pavilion', name: 'Pavilion 15', brandId: 'br_hp', categoryId: 'cat_laptops', image: '/images/products/hp_pavilion.webp', price: 58990, quantity: 16, minStock: 6, location: { zone: 'B', rack: '03', shelf: '01' }, createdAt: daysAgo(48), updatedAt: daysAgo(2), archived: false },
    { id: 'prod_dell_inspiron', name: 'Inspiron 14', brandId: 'br_dell', categoryId: 'cat_laptops', image: '/images/products/dell_inspiron.webp', price: 52990, quantity: 11, minStock: 5, location: { zone: 'B', rack: '03', shelf: '04' }, createdAt: daysAgo(45), updatedAt: hoursAgo(6), archived: false },
    { id: 'prod_macbook_air', name: 'MacBook Air M3', brandId: 'br_apple', categoryId: 'cat_laptops', image: '/images/products/macbook_air.png', price: 114900, quantity: 9, minStock: 5, location: { zone: 'B', rack: '04', shelf: '01' }, createdAt: daysAgo(40), updatedAt: hoursAgo(4), archived: false },

    // Clothes
    { id: 'prod_nike_tshirt', name: 'Dri-FIT T-Shirt', brandId: 'br_nike', categoryId: 'cat_clothes', image: '/images/products/nike_tshirt.webp', price: 2495, quantity: 85, minStock: 20, location: { zone: 'C', rack: '01', shelf: '02' }, createdAt: daysAgo(42), updatedAt: hoursAgo(2), archived: false },
    { id: 'prod_adidas_hoodie', name: 'Essentials Hoodie', brandId: 'br_adidas', categoryId: 'cat_clothes', image: '/images/products/adidas_hoodie.webp', price: 4299, quantity: 42, minStock: 12, location: { zone: 'C', rack: '01', shelf: '06' }, createdAt: daysAgo(38), updatedAt: daysAgo(1), archived: false },

    // Footwear
    { id: 'prod_nike_airmax', name: 'Air Max 270', brandId: 'br_nike', categoryId: 'cat_footwear', image: '/images/products/nike_airmax.png', price: 13995, quantity: 5, minStock: 10, location: { zone: 'C', rack: '03', shelf: '01' }, createdAt: daysAgo(35), updatedAt: hoursAgo(1), archived: false },
    { id: 'prod_adidas_ultra', name: 'Ultraboost Light', brandId: 'br_adidas', categoryId: 'cat_footwear', image: '/images/products/adidas_ultra.webp', price: 16999, quantity: 18, minStock: 8, location: { zone: 'C', rack: '03', shelf: '04' }, createdAt: daysAgo(30), updatedAt: daysAgo(2), archived: false },
    { id: 'prod_puma_rs', name: 'RS-X Sneakers', brandId: 'br_puma', categoryId: 'cat_footwear', image: '/images/products/puma_rsx.webp', price: 10999, quantity: 25, minStock: 8, location: { zone: 'C', rack: '04', shelf: '02' }, createdAt: daysAgo(28), updatedAt: daysAgo(3), archived: false },

    // Home
    { id: 'prod_dyson_v15', name: 'V15 Detect', brandId: 'br_dyson', categoryId: 'cat_home', image: '/images/products/dyson_v15.png', price: 62900, quantity: 7, minStock: 3, location: { zone: 'D', rack: '01', shelf: '01' }, createdAt: daysAgo(25), updatedAt: daysAgo(1), archived: false },
    { id: 'prod_bosch_mixer', name: 'TrueMixx Pro', brandId: 'br_bosch', categoryId: 'cat_home', image: '/images/products/bosch_mixer.webp', price: 7490, quantity: 15, minStock: 5, location: { zone: 'D', rack: '02', shelf: '03' }, createdAt: daysAgo(22), updatedAt: daysAgo(4), archived: false },
  ];

  // ---- Orders ---- (mix of today, yesterday, older)
  const orders = [
    // Urgent orders - today
    { id: 'TG10482', items: [{ productId: 'prod_airpods', quantity: 5, price: 24900 }], status: 'Processing', priority: 'Urgent', note: '', createdAt: hoursAgo(2, 15), updatedAt: hoursAgo(2, 15), history: [{ status: 'Received', timestamp: hoursAgo(2, 15), note: 'Order received' }, { status: 'Processing', timestamp: hoursAgo(1, 50), note: 'Started processing' }], archived: false },
    { id: 'TG10475', items: [{ productId: 'prod_iphone15', quantity: 3, price: 134900 }], status: 'Received', priority: 'Urgent', note: 'VIP client', createdAt: hoursAgo(1, 42), updatedAt: hoursAgo(1, 42), history: [{ status: 'Received', timestamp: hoursAgo(1, 42), note: 'Order received' }], archived: false },
    { id: 'TG10463', items: [{ productId: 'prod_macbook_air', quantity: 2, price: 114900 }, { productId: 'prod_airpods', quantity: 2, price: 24900 }], status: 'Received', priority: 'Urgent', note: '', createdAt: hoursAgo(1, 5), updatedAt: hoursAgo(1, 5), history: [{ status: 'Received', timestamp: hoursAgo(1, 5), note: 'Order received' }], archived: false },
    { id: 'TG10425', items: [{ productId: 'prod_thinkpad', quantity: 4, price: 114990 }], status: 'Processing', priority: 'Urgent', note: 'Corporate order', createdAt: hoursAgo(0, 45), updatedAt: hoursAgo(0, 45), history: [{ status: 'Received', timestamp: hoursAgo(0, 45), note: 'Order received' }, { status: 'Processing', timestamp: hoursAgo(0, 30), note: 'Started processing' }], archived: false },

    // High priority - today
    { id: 'TG10410', items: [{ productId: 'prod_sony_wh', quantity: 3, price: 29990 }], status: 'Processing', priority: 'High', note: '', createdAt: hoursAgo(3), updatedAt: hoursAgo(2), history: [{ status: 'Received', timestamp: hoursAgo(3), note: 'Order received' }, { status: 'Processing', timestamp: hoursAgo(2), note: '' }], archived: false },
    { id: 'TG10408', items: [{ productId: 'prod_galaxy_s24', quantity: 2, price: 129999 }], status: 'Ready', priority: 'High', note: '', createdAt: hoursAgo(4), updatedAt: hoursAgo(1), history: [{ status: 'Received', timestamp: hoursAgo(4), note: '' }, { status: 'Processing', timestamp: hoursAgo(3), note: '' }, { status: 'Ready', timestamp: hoursAgo(1), note: 'Ready for dispatch' }], archived: false },

    // Normal - today
    { id: 'TG10398', items: [{ productId: 'prod_nike_tshirt', quantity: 15, price: 2495 }, { productId: 'prod_adidas_hoodie', quantity: 8, price: 4299 }], status: 'Dispatched', priority: 'Normal', note: '', createdAt: hoursAgo(6), updatedAt: hoursAgo(1), history: [{ status: 'Received', timestamp: hoursAgo(6), note: '' }, { status: 'Processing', timestamp: hoursAgo(5), note: '' }, { status: 'Ready', timestamp: hoursAgo(3), note: '' }, { status: 'Dispatched', timestamp: hoursAgo(1), note: 'Out for delivery' }], archived: false },
    { id: 'TG10392', items: [{ productId: 'prod_jbl_flip', quantity: 6, price: 10999 }], status: 'Received', priority: 'Normal', note: '', createdAt: hoursAgo(5), updatedAt: hoursAgo(5), history: [{ status: 'Received', timestamp: hoursAgo(5), note: '' }], archived: false },
    { id: 'TG10385', items: [{ productId: 'prod_galaxy_buds', quantity: 10, price: 18999 }], status: 'Processing', priority: 'Normal', note: '', createdAt: hoursAgo(7), updatedAt: hoursAgo(4), history: [{ status: 'Received', timestamp: hoursAgo(7), note: '' }, { status: 'Processing', timestamp: hoursAgo(4), note: '' }], archived: false },
    { id: 'TG10378', items: [{ productId: 'prod_nike_airmax', quantity: 4, price: 13995 }], status: 'Received', priority: 'Normal', note: '', createdAt: hoursAgo(8), updatedAt: hoursAgo(8), history: [{ status: 'Received', timestamp: hoursAgo(8), note: '' }], archived: false },
    { id: 'TG10370', items: [{ productId: 'prod_hp_pavilion', quantity: 3, price: 58990 }, { productId: 'prod_dell_inspiron', quantity: 2, price: 52990 }], status: 'Completed', priority: 'Normal', note: '', createdAt: hoursAgo(10), updatedAt: hoursAgo(2), history: [{ status: 'Received', timestamp: hoursAgo(10), note: '' }, { status: 'Processing', timestamp: hoursAgo(8), note: '' }, { status: 'Ready', timestamp: hoursAgo(5), note: '' }, { status: 'Dispatched', timestamp: hoursAgo(3), note: '' }, { status: 'Completed', timestamp: hoursAgo(2), note: 'Delivered' }], archived: false },

    // Yesterday
    { id: 'TG10352', items: [{ productId: 'prod_dyson_v15', quantity: 2, price: 62900 }], status: 'Completed', priority: 'Normal', note: '', createdAt: daysAgo(1, 9), updatedAt: daysAgo(1, 17), history: [{ status: 'Received', timestamp: daysAgo(1, 9), note: '' }, { status: 'Processing', timestamp: daysAgo(1, 11), note: '' }, { status: 'Ready', timestamp: daysAgo(1, 14), note: '' }, { status: 'Dispatched', timestamp: daysAgo(1, 16), note: '' }, { status: 'Completed', timestamp: daysAgo(1, 17), note: '' }], archived: false },
    { id: 'TG10340', items: [{ productId: 'prod_ideapad', quantity: 5, price: 64990 }], status: 'Completed', priority: 'High', note: '', createdAt: daysAgo(1, 8), updatedAt: daysAgo(1, 16), history: [{ status: 'Received', timestamp: daysAgo(1, 8), note: '' }, { status: 'Processing', timestamp: daysAgo(1, 10), note: '' }, { status: 'Ready', timestamp: daysAgo(1, 13), note: '' }, { status: 'Dispatched', timestamp: daysAgo(1, 15), note: '' }, { status: 'Completed', timestamp: daysAgo(1, 16), note: '' }], archived: false },
    { id: 'TG10335', items: [{ productId: 'prod_puma_rs', quantity: 8, price: 10999 }], status: 'Completed', priority: 'Normal', note: '', createdAt: daysAgo(1, 10), updatedAt: daysAgo(1, 18), history: [{ status: 'Received', timestamp: daysAgo(1, 10), note: '' }, { status: 'Completed', timestamp: daysAgo(1, 18), note: '' }], archived: false },
    { id: 'TG10328', items: [{ productId: 'prod_adidas_ultra', quantity: 3, price: 16999 }, { productId: 'prod_adidas_hoodie', quantity: 6, price: 4299 }], status: 'Completed', priority: 'Normal', note: '', createdAt: daysAgo(1, 11), updatedAt: daysAgo(1, 19), history: [{ status: 'Received', timestamp: daysAgo(1, 11), note: '' }, { status: 'Completed', timestamp: daysAgo(1, 19), note: '' }], archived: false },

    // Older orders
    { id: 'TG10301', items: [{ productId: 'prod_iphone15', quantity: 5, price: 134900 }], status: 'Completed', priority: 'Normal', note: '', createdAt: daysAgo(3, 9), updatedAt: daysAgo(2, 14), history: [{ status: 'Received', timestamp: daysAgo(3, 9), note: '' }, { status: 'Completed', timestamp: daysAgo(2, 14), note: '' }], archived: false },
    { id: 'TG10295', items: [{ productId: 'prod_bosch_mixer', quantity: 4, price: 7490 }], status: 'Completed', priority: 'Normal', note: '', createdAt: daysAgo(4, 10), updatedAt: daysAgo(3, 15), history: [{ status: 'Received', timestamp: daysAgo(4, 10), note: '' }, { status: 'Completed', timestamp: daysAgo(3, 15), note: '' }], archived: false },
    { id: 'TG10288', items: [{ productId: 'prod_nike_tshirt', quantity: 25, price: 2495 }], status: 'Completed', priority: 'Normal', note: '', createdAt: daysAgo(5, 8), updatedAt: daysAgo(4, 12), history: [{ status: 'Received', timestamp: daysAgo(5, 8), note: '' }, { status: 'Completed', timestamp: daysAgo(4, 12), note: '' }], archived: false },
    { id: 'TG10275', items: [{ productId: 'prod_airpods', quantity: 12, price: 24900 }], status: 'Completed', priority: 'High', note: '', createdAt: daysAgo(6, 9), updatedAt: daysAgo(5, 16), history: [{ status: 'Received', timestamp: daysAgo(6, 9), note: '' }, { status: 'Completed', timestamp: daysAgo(5, 16), note: '' }], archived: false },
    { id: 'TG10260', items: [{ productId: 'prod_thinkpad', quantity: 3, price: 114990 }, { productId: 'prod_ideapad', quantity: 4, price: 64990 }], status: 'Completed', priority: 'Normal', note: '', createdAt: daysAgo(7, 10), updatedAt: daysAgo(6, 14), history: [{ status: 'Received', timestamp: daysAgo(7, 10), note: '' }, { status: 'Completed', timestamp: daysAgo(6, 14), note: '' }], archived: false },
  ];

  // ---- Activities ----
  const activities = [
    { id: 'act_1', type: 'received', description: '25 AirPods Pro received', details: 'Stock updated from 8 to 33', relatedId: 'prod_airpods', timestamp: todayAt(10, 42) },
    { id: 'act_2', type: 'dispatched', description: 'TG10398 dispatched', details: '15 Nike T-Shirts, 8 Adidas Hoodies', relatedId: 'TG10398', timestamp: todayAt(10, 39) },
    { id: 'act_3', type: 'stock-update', description: '8 Lenovo ThinkPad added', details: 'Stock: 6 → 14', relatedId: 'prod_thinkpad', timestamp: todayAt(10, 34) },
    { id: 'act_4', type: 'stock-update', description: 'Stock updated for Nike Dri-FIT T-Shirt', details: 'Stock: 70 → 85', relatedId: 'prod_nike_tshirt', timestamp: todayAt(10, 28) },
    { id: 'act_5', type: 'order', description: 'New urgent order TG10482', details: '5 AirPods Pro', relatedId: 'TG10482', timestamp: todayAt(9, 45) },
    { id: 'act_6', type: 'order', description: 'Order TG10370 completed', details: '3 HP Pavilion 15, 2 Dell Inspiron 14', relatedId: 'TG10370', timestamp: todayAt(9, 30) },
    { id: 'act_7', type: 'alert', description: 'Low stock: Nike Air Max 270', details: '5 units remaining (min: 10)', relatedId: 'prod_nike_airmax', timestamp: todayAt(9, 15) },
    { id: 'act_8', type: 'received', description: '12 Samsung Galaxy S24 received', details: 'Stock: 6 → 18', relatedId: 'prod_galaxy_s24', timestamp: todayAt(8, 50) },
    { id: 'act_9', type: 'dispatched', description: '7 Sony WH-1000XM5 dispatched', details: 'TG10410', relatedId: 'prod_sony_wh', timestamp: todayAt(8, 30) },
    { id: 'act_10', type: 'alert', description: 'Low stock: Sony WH-1000XM5', details: '6 units remaining (min: 10)', relatedId: 'prod_sony_wh', timestamp: todayAt(8, 25) },
    // Yesterday
    { id: 'act_11', type: 'received', description: '30 JBL Flip 6 received', details: 'Stock: 2 → 32', relatedId: 'prod_jbl_flip', timestamp: daysAgo(1, 16) },
    { id: 'act_12', type: 'order', description: 'Order TG10352 completed', details: '2 Dyson V15', relatedId: 'TG10352', timestamp: daysAgo(1, 17) },
    { id: 'act_13', type: 'dispatched', description: '5 Lenovo IdeaPad dispatched', details: 'TG10340', relatedId: 'prod_ideapad', timestamp: daysAgo(1, 15) },
    { id: 'act_14', type: 'stock-update', description: 'Min stock updated for AirPods Pro', details: '10 → 15', relatedId: 'prod_airpods', timestamp: daysAgo(1, 12) },
    { id: 'act_15', type: 'received', description: '20 Adidas Ultraboost received', details: 'Stock: 8 → 28', relatedId: 'prod_adidas_ultra', timestamp: daysAgo(1, 10) },
    // 2 days ago
    { id: 'act_16', type: 'order', description: 'New order TG10301', details: '5 iPhone 15 Pro', relatedId: 'TG10301', timestamp: daysAgo(2, 9) },
    { id: 'act_17', type: 'dispatched', description: '12 AirPods Pro dispatched', details: 'TG10275', relatedId: 'prod_airpods', timestamp: daysAgo(2, 14) },
  ];

  // ---- 30 Days Demo History Generation ----
  let histId = 10000;
  // Use a pseudo-random seed to make history stable but random-looking
  const rand = (min, max, seed) => {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    const rng = ((t ^ t >>> 14) >>> 0) / 4294967296;
    return Math.floor(rng * (max - min + 1)) + min;
  };

  let globalSeed = 42;

  // We generate history from 1 to 30 days ago
  for (let i = 1; i <= 30; i++) {
    const dayBase = new Date(today);
    dayBase.setDate(dayBase.getDate() - i);
    
    // Weekends have fewer orders
    const isWeekend = dayBase.getDay() === 0 || dayBase.getDay() === 6;
    const minOrders = isWeekend ? 3 : 8;
    const maxOrders = isWeekend ? 8 : 16;
    const numOrders = rand(minOrders, maxOrders, globalSeed++);
    
    for (let o = 0; o < numOrders; o++) {
      const orderHour = rand(8, 18, globalSeed++);
      const orderDate = new Date(dayBase);
      orderDate.setHours(orderHour, rand(0, 59, globalSeed++));
      
      const numItems = rand(1, 3, globalSeed++);
      const items = [];
      for (let k = 0; k < numItems; k++) {
         const p = products[rand(0, products.length - 1, globalSeed++)];
         // Price logic: if it's an expensive product (laptops/phones), order 1-2. Clothes/accessories 2-10.
         const maxQty = p.price > 50000 ? 2 : 8;
         const qty = rand(1, maxQty, globalSeed++);
         if (!items.find(it => it.productId === p.id)) {
           items.push({ productId: p.id, price: p.price, quantity: qty });
         }
      }
      if (items.length === 0) continue;
      
      const orderId = 'TGH' + (histId++);
      orders.push({
        id: orderId,
        items,
        status: 'Completed',
        priority: 'Normal',
        note: '',
        createdAt: orderDate.toISOString(),
        updatedAt: orderDate.toISOString(),
        history: [{ status: 'Completed', timestamp: orderDate.toISOString(), note: '' }],
        archived: false
      });
      
      const itemsSum = items.reduce((s, it) => s + it.quantity, 0);
      activities.push({
        id: 'act_h_' + histId,
        type: 'dispatched',
        description: `Order ${orderId} dispatched`,
        details: `${itemsSum} units dispatched`,
        relatedId: orderId,
        timestamp: orderDate.toISOString()
      });
    }

    // Historical stock received (every other day roughly)
    if (rand(0, 1, globalSeed++) === 1) {
      const recDate = new Date(dayBase);
      recDate.setHours(rand(8, 16, globalSeed++), rand(0, 59, globalSeed++));
      
      const p = products[rand(0, products.length - 1, globalSeed++)];
      const recQty = rand(20, 100, globalSeed++);
      activities.push({
        id: 'act_hr_' + histId,
        type: 'received',
        description: `${recQty} ${p.name} received`,
        details: 'Batch restock',
        relatedId: p.id,
        timestamp: recDate.toISOString()
      });
    }
  }

  // Sort orders and activities chronologically mostly for sanity
  orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  // ---- Warehouse Settings ----
  const settings = {
    warehouseName: 'TOGO Main Warehouse',
    warehouseImage: '',
    adminName: 'Admin',
    adminImage: '',
    adminRole: 'Warehouse Admin'
  };

  return { categories, brands, products, orders, activities, settings };
}
