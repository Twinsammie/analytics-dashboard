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
} from "recharts";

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

// Mock data
const mockOrders = [
  {
    id: "#12345",
    customer: "John Doe",
    date: "2024-12-01",
    amount: "$1,234",
    status: "Completed",
  },
  {
    id: "#12344",
    customer: "Jane Smith",
    date: "2024-12-01",
    amount: "$856",
    status: "Processing",
  },
  {
    id: "#12343",
    customer: "Bob Johnson",
    date: "2024-11-30",
    amount: "$2,341",
    status: "Pending",
  },
  {
    id: "#12342",
    customer: "Alice Brown",
    date: "2024-11-30",
    amount: "$567",
    status: "Completed",
  },
  {
    id: "#12341",
    customer: "Charlie Wilson",
    date: "2024-11-29",
    amount: "$1,890",
    status: "Processing",
  },
];

const mockProducts = [
  { name: "Premium Widget", sales: 1234, revenue: "$45,678" },
  { name: "Standard Package", sales: 987, revenue: "$32,100" },
  { name: "Basic Bundle", sales: 756, revenue: "$18,900" },
  { name: "Pro Service", sales: 543, revenue: "$27,150" },
];

const mockCustomers = Array.from({ length: 150 }, (_, i) => ({ id: i }));

const exportToCsv = (filename, data) => {
  const csvContent = [
    Object.keys(data[0]).join(","),
    ...data.map((row) => Object.values(row).join(",")),
  ].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv" });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  window.URL.revokeObjectURL(url);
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
      await new Promise((resolve) => setTimeout(resolve, 500));
      if (!mounted) return;
      setOrders(mockOrders);
      setProducts(mockProducts);
      setCustomers(mockCustomers);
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

  const revenueByDay = useMemo(() => {
    const days = ranges[rangeKey] || 30;
    const today = new Date();
    const series = Array.from({ length: days }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (days - 1 - i));
      const key = d.toISOString().slice(0, 10);
      return { date: key, revenue: 0, orders: 0 };
    });

    const map = new Map(series.map((s) => [s.date, s]));

    orders.forEach((o) => {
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
    const data = products.map((p) => {
      const r = parseAmount(p.revenue);
      return { name: p.name, value: r || (p.sales || 0) * 10 };
    });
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
        <header className="bg-white border-b border-gray-200 px-4 md:px-6 lg:px-8 py-3 md:py-4">
          <h2 className="text-lg md:text-xl font-semibold text-gray-900 truncate">
            Analytics
          </h2>
        </header>
        <main className="p-4 md:p-6 lg:p-8">
          <p className="text-sm md:text-base text-gray-600">
            Loading analytics…
          </p>
        </main>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <header className="bg-white border-b border-gray-200 px-4 md:px-6 lg:px-8 py-3 md:py-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg md:text-xl font-semibold text-gray-900 truncate">
              Analytics
            </h2>
            <p className="text-xs md:text-sm text-gray-500 break-words">
              Overview and performance metrics
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 md:gap-3">
            <select
              value={rangeKey}
              onChange={(e) => setRangeKey(e.target.value)}
              className="px-3 py-2 text-sm md:text-base rounded-md border border-gray-300 focus:ring-2 focus:ring-blue-500"
            >
              <option value="this_month">Last 30 days</option>
              <option value="last_90">Last 90 days</option>
              <option value="last_365">Last 365 days</option>
            </select>
            <button
              onClick={handleExportSummary}
              className="px-3 md:px-4 py-2 text-sm md:text-base bg-gray-100 hover:bg-gray-200 rounded-md font-medium whitespace-nowrap"
            >
              Export summary
            </button>
          </div>
        </div>
      </header>

      <main className="p-4 md:p-6 lg:p-8 overflow-auto">
        <div className="max-w-7xl mx-auto space-y-4 md:space-y-6">
          {/* KPI row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 lg:gap-6">
            <div className="bg-white rounded-lg md:rounded-xl p-4 md:p-6 border border-gray-200">
              <p className="text-xs md:text-sm text-gray-500 truncate">
                Total Revenue
              </p>
              <p className="text-lg md:text-xl lg:text-2xl font-bold text-gray-900 truncate">
                $
                {kpi.totalRevenue.toLocaleString(undefined, {
                  maximumFractionDigits: 0,
                })}
              </p>
              <p className="text-xs md:text-sm text-gray-400 mt-1 md:mt-2 break-words">
                Sum across selected range
              </p>
            </div>

            <div className="bg-white rounded-lg md:rounded-xl p-4 md:p-6 border border-gray-200">
              <p className="text-xs md:text-sm text-gray-500 truncate">
                Total Orders
              </p>
              <p className="text-lg md:text-xl lg:text-2xl font-bold text-gray-900 truncate">
                {kpi.totalOrders}
              </p>
              <p className="text-xs md:text-sm text-gray-400 mt-1 md:mt-2 break-words">
                Orders placed
              </p>
            </div>

            <div className="bg-white rounded-lg md:rounded-xl p-4 md:p-6 border border-gray-200">
              <p className="text-xs md:text-sm text-gray-500 truncate">
                Avg Order Value
              </p>
              <p className="text-lg md:text-xl lg:text-2xl font-bold text-gray-900 truncate">
                ${kpi.avgOrder.toFixed(2)}
              </p>
              <p className="text-xs md:text-sm text-gray-400 mt-1 md:mt-2 break-words">
                Average revenue per order
              </p>
            </div>

            <div className="bg-white rounded-lg md:rounded-xl p-4 md:p-6 border border-gray-200">
              <p className="text-xs md:text-sm text-gray-500 truncate">
                Customers
              </p>
              <p className="text-lg md:text-xl lg:text-2xl font-bold text-gray-900 truncate">
                {kpi.totalCustomers}
              </p>
              <p className="text-xs md:text-sm text-gray-400 mt-1 md:mt-2 break-words">
                Unique customers
              </p>
            </div>
          </div>

          {/* Charts row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
            <div className="lg:col-span-2 bg-white rounded-lg md:rounded-xl p-4 md:p-6 border border-gray-200">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3 md:mb-4 gap-2">
                <h3 className="text-base md:text-lg font-bold text-gray-900 truncate">
                  Revenue (trend)
                </h3>
                <p className="text-xs md:text-sm text-gray-500 whitespace-nowrap">
                  {ranges[rangeKey]} day range
                </p>
              </div>
              <div className="h-48 md:h-56 lg:h-64">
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
                    <XAxis
                      dataKey="date"
                      tickFormatter={(d) => d.slice(5)}
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis tick={{ fontSize: 12 }} />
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

            <div className="bg-white rounded-lg md:rounded-xl p-4 md:p-6 border border-gray-200">
              <h3 className="text-base md:text-lg font-bold text-gray-900 mb-3 truncate">
                Orders by status
              </h3>
              <div className="h-48 md:h-56 lg:h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ordersByStatus}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="status" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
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
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
            <div className="bg-white rounded-lg md:rounded-xl p-4 md:p-6 border border-gray-200 lg:col-span-1">
              <h3 className="text-base md:text-lg font-bold text-gray-900 mb-3 break-words">
                Top products (by revenue)
              </h3>
              <div className="h-48 md:h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={revenueByProduct}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={30}
                      outerRadius={60}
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

            <div className="lg:col-span-2 bg-white rounded-lg md:rounded-xl p-4 md:p-6 border border-gray-200">
              <h3 className="text-base md:text-lg font-bold text-gray-900 mb-3 truncate">
                Product breakdown
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs md:text-sm">
                  <thead className="text-left text-xs text-gray-500 uppercase">
                    <tr>
                      <th className="pb-2 pr-2">Product</th>
                      <th className="pb-2 pr-2">Sales</th>
                      <th className="pb-2">Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p, i) => (
                      <tr key={i} className="border-t border-gray-200">
                        <td className="py-2 md:py-3 pr-2 truncate max-w-[150px]">
                          {p.name}
                        </td>
                        <td className="py-2 md:py-3 pr-2">{p.sales ?? 0}</td>
                        <td className="py-2 md:py-3 whitespace-nowrap">
                          {p.revenue ?? "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="bg-white rounded-lg md:rounded-xl p-4 md:p-6 border border-gray-200">
            <h3 className="text-base md:text-lg font-bold text-gray-900 mb-3 truncate">
              Notes & insights
            </h3>
            <ul className="list-disc pl-4 md:pl-5 text-xs md:text-sm text-gray-700 space-y-1">
              <li className="break-words">
                Revenue numbers in the demo are derived from mock order amounts.
              </li>
              <li className="break-words">
                Use the date range selector at top-right to change the sparkline
                range.
              </li>
              <li className="break-words">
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
