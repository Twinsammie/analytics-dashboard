import React, { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ReTooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import * as api from "../api/mockApi";
import exportToCsv from "../utils/exportCSV";

/*
  Analytics page
  - KPIs (total revenue, orders, avg order value, customers)
  - Revenue sparkline (by day)
  - Orders by status (bar)
  - Revenue by product (pie)
  - Date range selector (affects sparkline)
  - Export summary button
*/

const COLORS = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#06b6d4",
];

const parseAmount = (s) => {
  if (!s) return 0;
  return Number(String(s).replace(/[^0-9.-]+/g, "")) || 0;
};

const ranges = {
  this_month: 30,
  last_90: 90,
  last_365: 365,
};

const Analytics = () => {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [rangeKey, setRangeKey] = useState("this_month");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      const [o, p, c] = await Promise.all([
        api.fetchOrders(),
        api.fetchProducts(),
        api.fetchCustomers(),
      ]);
      if (!mounted) return;
      setOrders(o);
      setProducts(p);
      setCustomers(c);
      setLoading(false);
    };
    load();
    return () => (mounted = false);
  }, []);

  const kpi = useMemo(() => {
    const totalRevenue = orders.reduce(
      (sum, o) => sum + parseAmount(o.amount),
      0
    );
    const totalOrders = orders.length;
    const avgOrder = totalOrders ? totalRevenue / totalOrders : 0;
    const totalCustomers = customers.length;
    return {
      totalRevenue,
      totalOrders,
      avgOrder,
      totalCustomers,
    };
  }, [orders, customers]);

  // revenue per day for the chosen range
  const revenueByDay = useMemo(() => {
    const days = ranges[rangeKey] || 30;
    // create last N days series
    const today = new Date();
    const series = Array.from({ length: days }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (days - 1 - i));
      const key = d.toISOString().slice(0, 10);
      return { date: key, revenue: 0, orders: 0 };
    });

    const map = new Map(series.map((s) => [s.date, s]));

    orders.forEach((o) => {
      // try parse date from order.date; fallback to recent
      let parsed;
      try {
        parsed = new Date(o.date);
        if (isNaN(parsed)) throw new Error("bad date");
      } catch {
        parsed = new Date();
      }
      const key = parsed.toISOString().slice(0, 10);
      if (map.has(key)) {
        const entry = map.get(key);
        entry.revenue += parseAmount(o.amount);
        entry.orders += 1;
      }
    });

    return Array.from(map.values());
  }, [orders, rangeKey]);

  const ordersByStatus = useMemo(() => {
    const counts = {};
    orders.forEach((o) => {
      const s = o.status || "Unknown";
      counts[s] = (counts[s] || 0) + 1;
    });
    return Object.entries(counts).map(([status, value]) => ({ status, value }));
  }, [orders]);

  const revenueByProduct = useMemo(() => {
    // if products include revenue fields use that, otherwise estimate from product sales * avg order value fraction
    // Try to parse product.revenue if present
    const data = products.map((p) => {
      const r = parseAmount(p.revenue);
      return { name: p.name, value: r || (p.sales || 0) * 10 }; // fallback estimation
    });
    // sort and return top 6
    return data.sort((a, b) => b.value - a.value).slice(0, 6);
  }, [products]);

  const handleExportSummary = () => {
    const summary = [
      { metric: "Total Revenue", value: `$${kpi.totalRevenue.toFixed(2)}` },
      { metric: "Total Orders", value: kpi.totalOrders },
      { metric: "Avg Order Value", value: `$${kpi.avgOrder.toFixed(2)}` },
      { metric: "Total Customers", value: kpi.totalCustomers },
    ];
    exportToCsv("analytics-summary.csv", summary);
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-gray-200 px-8 py-4">
          <h2 className="text-xl font-semibold">Analytics</h2>
        </header>
        <main className="p-8">Loading analytics…</main>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Analytics</h2>
          <p className="text-sm text-gray-500">
            Overview and performance metrics
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={rangeKey}
            onChange={(e) => setRangeKey(e.target.value)}
            className="rounded-md border-gray-200"
          >
            <option value="this_month">Last 30 days</option>
            <option value="last_90">Last 90 days</option>
            <option value="last_365">Last 365 days</option>
          </select>
          <button
            onClick={handleExportSummary}
            className="px-4 py-2 bg-gray-100 rounded-md"
          >
            Export summary
          </button>
        </div>
      </header>

      <main className="p-8 overflow-auto">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* KPI row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <p className="text-sm text-gray-500">Total Revenue</p>
              <p className="text-2xl font-bold">
                $
                {kpi.totalRevenue.toLocaleString(undefined, {
                  maximumFractionDigits: 0,
                })}
              </p>
              <p className="text-sm text-gray-400 mt-2">
                Sum across selected range
              </p>
            </div>

            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <p className="text-sm text-gray-500">Total Orders</p>
              <p className="text-2xl font-bold">{kpi.totalOrders}</p>
              <p className="text-sm text-gray-400 mt-2">Orders placed</p>
            </div>

            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <p className="text-sm text-gray-500">Avg Order Value</p>
              <p className="text-2xl font-bold">${kpi.avgOrder.toFixed(2)}</p>
              <p className="text-sm text-gray-400 mt-2">
                Average revenue per order
              </p>
            </div>

            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <p className="text-sm text-gray-500">Customers</p>
              <p className="text-2xl font-bold">{kpi.totalCustomers}</p>
              <p className="text-sm text-gray-400 mt-2">Unique customers</p>
            </div>
          </div>

          {/* Charts row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-xl p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold">Revenue (trend)</h3>
                <p className="text-sm text-gray-500">
                  {ranges[rangeKey]} day range
                </p>
              </div>
              <div style={{ height: 260 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={revenueByDay}>
                    <defs>
                      <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="5%"
                          stopColor="#3b82f6"
                          stopOpacity={0.3}
                        />
                        <stop
                          offset="95%"
                          stopColor="#3b82f6"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                    <XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} />
                    <YAxis />
                    <ReTooltip />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#3b82f6"
                      fill="url(#rev)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <h3 className="text-lg font-bold mb-3">Orders by status</h3>
              <div style={{ height: 260 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ordersByStatus}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="status" />
                    <YAxis />
                    <ReTooltip />
                    <Bar dataKey="value" fill="#3b82f6">
                      {ordersByStatus.map((entry, idx) => (
                        <Cell
                          key={`cell-${idx}`}
                          fill={COLORS[idx % COLORS.length]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Revenue by product + table */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl p-6 border border-gray-200 lg:col-span-1">
              <h3 className="text-lg font-bold mb-3">
                Top products (by revenue)
              </h3>
              <div style={{ height: 220 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={revenueByProduct}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={40}
                      outerRadius={80}
                      paddingAngle={3}
                    >
                      {revenueByProduct.map((entry, idx) => (
                        <Cell
                          key={`cell-${idx}`}
                          fill={COLORS[idx % COLORS.length]}
                        />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-2 bg-white rounded-xl p-6 border border-gray-200">
              <h3 className="text-lg font-bold mb-3">Product breakdown</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-left text-xs text-gray-500 uppercase">
                    <tr>
                      <th className="pb-2">Product</th>
                      <th className="pb-2">Sales</th>
                      <th className="pb-2">Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p, i) => (
                      <tr key={i} className="border-t">
                        <td className="py-3">{p.name}</td>
                        <td className="py-3">{p.sales ?? 0}</td>
                        <td className="py-3">{p.revenue ?? "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Small notes */}
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <h3 className="text-lg font-bold mb-3">Notes & insights</h3>
            <ul className="list-disc pl-5 text-sm text-gray-700">
              <li>
                Revenue numbers in the demo are derived from mock order amounts.
              </li>
              <li>
                Use the date range selector at top-right to change the sparkline
                range.
              </li>
              <li>
                Export the summarized KPIs to CSV using the Export summary
                button.
              </li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Analytics;
