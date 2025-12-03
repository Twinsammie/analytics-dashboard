// src/api/mockApi.js
// Persisted mock API with restore helpers for undo operations.

const KEY_ORDERS = "mock_orders_v1";
const KEY_PRODUCTS = "mock_products_v1";
const KEY_CUSTOMERS = "mock_customers_v1";
const KEY_MESSAGES = "mock_messages_v1";

const defaultOrders = [
  {
    id: "#12860",
    customer: "Alice Green",
    date: "2024-12-01",
    amount: "$120.00",
    status: "Pending",
    viewed: false,
    items: [{ sku: "SKU-1", name: "Sample", qty: 1, price: "$120.00" }],
  },
  {
    id: "#12859",
    customer: "Robert Fox",
    date: "2024-11-30",
    amount: "$458.00",
    status: "Completed",
    viewed: false,
  },
  {
    id: "#12858",
    customer: "Jenny Wilson",
    date: "2024-11-30",
    amount: "$892.00",
    status: "Processing",
    viewed: false,
  },
  {
    id: "#12857",
    customer: "Wade Warren",
    date: "2024-11-29",
    amount: "$234.00",
    status: "Completed",
    viewed: true,
  },
  {
    id: "#12856",
    customer: "Esther Howard",
    date: "2024-11-29",
    amount: "$678.00",
    status: "Pending",
    viewed: true,
  },
  {
    id: "#12855",
    customer: "Cameron Williamson",
    date: "2024-11-28",
    amount: "$1,234.00",
    status: "Completed",
    viewed: false,
  },
];

const defaultProducts = [
  {
    name: "Wireless Headphones",
    sales: 1847,
    revenue: "$92,350",
    change: "+12%",
    description: "Comfortable wireless audio",
  },
  {
    name: "Smart Watch Pro",
    sales: 1523,
    revenue: "$76,150",
    change: "+8%",
    description: "Health and notifications on wrist",
  },
  {
    name: "Laptop Stand",
    sales: 1289,
    revenue: "$38,670",
    change: "-3%",
    description: "Ergonomic aluminum stand",
  },
  {
    name: "USB-C Cable",
    sales: 1156,
    revenue: "$23,120",
    change: "+15%",
    description: "Durable braided cable",
  },
];

const defaultCustomers = [
  {
    id: "c_robert",
    name: "Robert Fox",
    email: "robert@example.com",
    orders: 12,
  },
  {
    id: "c_jenny",
    name: "Jenny Wilson",
    email: "jenny@example.com",
    orders: 8,
  },
  { id: "c_wade", name: "Wade Warren", email: "wade@example.com", orders: 3 },
];

const defaultMessages = [
  {
    id: "m1",
    title: "Welcome to AdminPro",
    body: "Thanks for trying the Analytics Dashboard demo. This message confirms notifications are working.",
    date: "2025-01-10",
    read: false,
  },
  {
    id: "m2",
    title: "New Order Received",
    body: "Order #12860 was placed by Alice Green. Check the Orders page for details.",
    date: "2025-01-09",
    read: false,
  },
  {
    id: "m3",
    title: "Weekly Report Ready",
    body: "Your weekly sales report is ready for review.",
    date: "2025-01-08",
    read: true,
  },
  {
    id: "m4",
    title: "Maintenance Notice",
    body: "Scheduled maintenance on Jan 15 between 02:00 and 04:00 UTC.",
    date: "2025-01-07",
    read: true,
  },
];

const wait = (ms = 120) => new Promise((res) => setTimeout(res, ms));

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return JSON.parse(JSON.stringify(fallback));
    return JSON.parse(raw);
  } catch (e) {
    console.warn("readStorage failed", key, e);
    return JSON.parse(JSON.stringify(fallback));
  }
}

function writeStorage(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.warn("writeStorage failed", key, e);
  }
}

let orders = readStorage(KEY_ORDERS, defaultOrders);
let products = readStorage(KEY_PRODUCTS, defaultProducts);
let customers = readStorage(KEY_CUSTOMERS, defaultCustomers);
let messages = readStorage(KEY_MESSAGES, defaultMessages);

function persistOrders() {
  writeStorage(KEY_ORDERS, orders);
}
function persistProducts() {
  writeStorage(KEY_PRODUCTS, products);
}
function persistCustomers() {
  writeStorage(KEY_CUSTOMERS, customers);
}
function persistMessages() {
  writeStorage(KEY_MESSAGES, messages);
}

/* Orders */
export async function fetchOrders() {
  await wait();
  return orders.map((o) => ({ ...o }));
}

export async function fetchOrder(id) {
  await wait();
  return { ...(orders.find((o) => o.id === id) || null) };
}

export async function fetchUnviewedCount() {
  await wait();
  return orders.filter((o) => !o.viewed).length;
}

export async function markAllOrdersViewed() {
  await wait();
  orders = orders.map((o) => ({ ...o, viewed: true }));
  persistOrders();
  return true;
}

export async function createOrder(order) {
  await wait();
  const newOrder = { ...order, viewed: false };
  // ensure no duplicates by id; if exists replace, else add to front
  orders = [newOrder, ...orders.filter((o) => o.id !== newOrder.id)];
  persistOrders();
  return { ...newOrder };
}

export async function updateOrder(id, patch) {
  await wait();
  orders = orders.map((o) => (o.id === id ? { ...o, ...patch } : o));
  persistOrders();
  return { ...(orders.find((o) => o.id === id) || null) };
}

export async function deleteOrder(id) {
  await wait();
  const before = orders;
  orders = orders.filter((o) => o.id !== id);
  persistOrders();
  return true;
}

// restoreOrder: inserts or replaces an order (used for undo)
export async function restoreOrder(order) {
  await wait();
  if (!order || !order.id) return null;
  // remove any existing with same id then re-add to front
  orders = [order, ...orders.filter((o) => o.id !== order.id)];
  persistOrders();
  return { ...order };
}

/* Products */
export async function fetchProducts() {
  await wait();
  return products.map((p) => ({ ...p }));
}

export async function fetchProductByName(name) {
  await wait();
  return { ...(products.find((p) => p.name === name) || null) };
}

export async function createProduct(p) {
  await wait();
  let finalName = p.name;
  if (products.some((x) => x.name === finalName))
    finalName = `${p.name} (copy)`;
  const newP = { ...p, name: finalName };
  products = [newP, ...products.filter((q) => q.name !== finalName)];
  persistProducts();
  return { ...newP };
}

export async function updateProduct(name, patch) {
  await wait();
  products = products.map((p) => (p.name === name ? { ...p, ...patch } : p));
  persistProducts();
  return { ...(products.find((p) => p.name === (patch.name || name)) || null) };
}

export async function deleteProduct(name) {
  await wait();
  products = products.filter((p) => p.name !== name);
  persistProducts();
  return true;
}

export async function restoreProduct(prod) {
  await wait();
  if (!prod || !prod.name) return null;
  products = [prod, ...products.filter((p) => p.name !== prod.name)];
  persistProducts();
  return { ...prod };
}

/* Customers */
export async function fetchCustomers() {
  await wait();
  return customers.map((c) => ({ ...c }));
}

export async function createCustomer(cust) {
  await wait();
  const id = cust.id || `c_${Date.now()}`;
  const newC = { ...cust, id };
  customers = [newC, ...customers.filter((x) => x.id !== id)];
  persistCustomers();
  return { ...newC };
}

export async function updateCustomer(id, patch) {
  await wait();
  customers = customers.map((c) => (c.id === id ? { ...c, ...patch } : c));
  persistCustomers();
  return { ...(customers.find((c) => c.id === id) || null) };
}

export async function deleteCustomer(id) {
  await wait();
  customers = customers.filter((c) => c.id !== id);
  persistCustomers();
  return true;
}

export async function restoreCustomer(cust) {
  await wait();
  if (!cust || !cust.id) return null;
  customers = [cust, ...customers.filter((c) => c.id !== cust.id)];
  persistCustomers();
  return { ...cust };
}

/* Messages (persisted) */
export async function fetchMessages() {
  await wait();
  return messages.map((m) => ({ ...m }));
}

export async function fetchUnreadMessagesCount() {
  await wait();
  return messages.filter((m) => !m.read).length;
}

export async function markMessageRead(id) {
  await wait();
  messages = messages.map((m) => (m.id === id ? { ...m, read: true } : m));
  persistMessages();
  return true;
}

export async function markMessageUnread(id) {
  await wait();
  messages = messages.map((m) => (m.id === id ? { ...m, read: false } : m));
  persistMessages();
  return true;
}

export async function markAllMessagesRead() {
  await wait();
  messages = messages.map((m) => ({ ...m, read: true }));
  persistMessages();
  return true;
}

export async function createMessage(msg) {
  await wait();
  const newMsg = {
    ...msg,
    id: `m${Math.floor(Math.random() * 100000)}`,
    read: false,
  };
  messages = [newMsg, ...messages];
  persistMessages();
  return { ...newMsg };
}
