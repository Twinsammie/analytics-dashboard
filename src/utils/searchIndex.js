// searchIndex: now includes free-text across order items, product description, message body
import * as api from "../api/mockApi";

let INDEX = [];

function normalize(s) {
  return (s || "").toString().toLowerCase();
}

export async function buildIndex() {
  const [orders, products, customers, messages] = await Promise.all([
    api.fetchOrders(),
    api.fetchProducts(),
    api.fetchCustomers(),
    api.fetchMessages(),
  ]);

  INDEX = [
    ...orders.map((o) => ({
      id: o.id,
      title: o.id,
      subtitle: o.customer,
      type: "order",
      page: "orders",
      content: [
        o.customer,
        o.status,
        o.date,
        (o.items || []).map((it) => `${it.name} ${it.sku}`).join(" "),
      ].join(" "),
    })),
    ...products.map((p) => ({
      id: p.name,
      title: p.name,
      subtitle: `${p.sales ?? 0} sales`,
      type: "product",
      page: "products",
      content: [p.name, p.description, p.revenue].join(" "),
    })),
    ...customers.map((c) => ({
      id: c.id || c.email || c.name,
      title: c.name,
      subtitle: c.email,
      type: "customer",
      page: "customers",
      content: [c.name, c.email].join(" "),
    })),
    ...messages.map((m) => ({
      id: m.id,
      title: m.title,
      subtitle: m.date,
      type: "message",
      page: "messages",
      content: [m.title, m.body].join(" "),
    })),
  ];
  return INDEX;
}

export function queryIndex(q = "", limit = 8) {
  if (!q || !q.trim()) return [];
  const needle = q.toLowerCase().trim();
  const scored = INDEX.map((it) => {
    const t = normalize(it.title);
    const s = normalize(it.subtitle);
    const c = normalize(it.content || "");
    let score = 0;
    if (t === needle) score += 200;
    else if (t.includes(needle)) score += 120;
    if (s.includes(needle)) score += 60;
    if (c.includes(needle)) score += 40;
    // small boost for exact id match
    if ((it.id || "").toLowerCase() === needle) score += 250;
    return { ...it, score };
  })
    .filter((it) => it.score > 0)
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, limit);
}
