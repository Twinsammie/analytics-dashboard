// src/pages/Reports.jsx
import React, { useEffect, useMemo, useState } from "react";
import * as api from "../api/mockApi";
import exportToCsv from "../utils/exportCSV";

const AVAILABLE_REPORTS = [
  { id: "sales_summary", title: "Sales summary" },
  { id: "top_products", title: "Top products" },
  { id: "customers", title: "Customer list" },
];

const Reports = () => {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedReport, setSelectedReport] = useState("sales_summary");
  const [rangeDays, setRangeDays] = useState(30);
  const [scheduledReports, setScheduledReports] = useState([]);
  const [running, setRunning] = useState(false);

  // Load all data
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

  // Cutoff date for filters
  const cutoff = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - rangeDays);
    return d;
  }, [rangeDays]);

  const filteredOrders = useMemo(
    () =>
      orders.filter((o) => {
        const od = new Date(o.date);
        return !isNaN(od) && od >= cutoff;
      }),
    [orders, cutoff]
  );

  // Generate CSV based on selected report
  const generateReport = async () => {
    setRunning(true);

    try {
      if (selectedReport === "sales_summary") {
        const totalRevenue = filteredOrders.reduce(
          (sum, o) =>
            sum +
            (Number(String(o.amount || "").replace(/[^0-9.-]+/g, "")) || 0),
          0
        );

        const rows = [
          { metric: "Total revenue", value: totalRevenue.toFixed(2) },
          { metric: "Orders", value: filteredOrders.length },
          {
            metric: "Average order value",
            value: filteredOrders.length
              ? (totalRevenue / filteredOrders.length).toFixed(2)
              : "0.00",
          },
        ];
        exportToCsv("report-sales-summary.csv", rows);
      }

      if (selectedReport === "top_products") {
        const rows = products.map((p) => ({
          product: p.name,
          sales: p.sales ?? 0,
          revenue: p.revenue ?? "-",
        }));
        exportToCsv("report-top-products.csv", rows);
      }

      if (selectedReport === "customers") {
        const rows = customers.map((c) => ({
          name: c.name,
          email: c.email ?? "-",
          orders: c.orders ?? 0,
        }));
        exportToCsv("report-customers.csv", rows);
      }
    } finally {
      setRunning(false);
    }
  };

  const scheduleReport = () => {
    const entry = {
      id: `s${Date.now()}`,
      report: selectedReport,
      rangeDays,
      cron: "daily",
      createdAt: new Date().toISOString(),
    };
    setScheduledReports((prev) => [entry, ...prev]);
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col">
        <header className="bg-white border-b px-8 py-4">
          <h2 className="text-xl font-semibold">Reports</h2>
        </header>
        <main className="p-8 text-gray-600 text-sm">Loading report data…</main>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* HEADER */}
      <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Reports</h2>
          <p className="text-sm text-gray-500">
            Generate exports and schedule recurring reports
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Report selector */}
          <select
            value={selectedReport}
            onChange={(e) => setSelectedReport(e.target.value)}
            className="rounded-md border-gray-300"
          >
            {AVAILABLE_REPORTS.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title}
              </option>
            ))}
          </select>

          {/* Range selector */}
          <select
            value={String(rangeDays)}
            onChange={(e) => setRangeDays(Number(e.target.value))}
            className="rounded-md border-gray-300"
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
            <option value={365}>Last 365 days</option>
          </select>

          {/* Buttons */}
          <button
            onClick={generateReport}
            disabled={running}
            className="px-4 py-2 bg-gray-100 rounded-md"
          >
            {running ? "Generating…" : "Generate"}
          </button>

          <button
            onClick={scheduleReport}
            className="px-4 py-2 bg-blue-600 text-white rounded-md"
          >
            Schedule
          </button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="p-8 overflow-auto">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* PREVIEW */}
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <h3 className="text-lg font-bold mb-3">Report preview</h3>
            <p className="text-sm text-gray-600 mb-4">
              This preview shows the data that will be exported based on the
              selected report and date range.
            </p>

            {/* SALES SUMMARY */}
            {selectedReport === "sales_summary" && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <PreviewCard
                  label="Total revenue"
                  value={
                    "$" +
                    filteredOrders
                      .reduce(
                        (sum, o) =>
                          sum +
                          (Number(
                            String(o.amount || "").replace(/[^0-9.-]+/g, "")
                          ) || 0),
                        0
                      )
                      .toFixed(2)
                  }
                />
                <PreviewCard label="Orders" value={filteredOrders.length} />
                <PreviewCard
                  label="Avg order"
                  value={
                    "$" +
                    (filteredOrders.length
                      ? (
                          filteredOrders.reduce(
                            (sum, o) =>
                              sum +
                              (Number(
                                String(o.amount || "").replace(/[^0-9.-]+/g, "")
                              ) || 0),
                            0
                          ) / filteredOrders.length
                        ).toFixed(2)
                      : "0.00")
                  }
                />
              </div>
            )}

            {/* TOP PRODUCTS */}
            {selectedReport === "top_products" && (
              <div>
                <p className="text-sm text-gray-600 mb-2">
                  Top products (demo data)
                </p>
                <Table
                  headers={["Product", "Sales", "Revenue"]}
                  rows={products.map((p) => [
                    p.name,
                    p.sales ?? 0,
                    p.revenue ?? "-",
                  ])}
                />
              </div>
            )}

            {/* CUSTOMERS */}
            {selectedReport === "customers" && (
              <div>
                <p className="text-sm text-gray-600 mb-2">List of customers</p>
                <Table
                  headers={["Name", "Email", "Orders"]}
                  rows={customers.map((c) => [
                    c.name,
                    c.email ?? "-",
                    c.orders ?? 0,
                  ])}
                />
              </div>
            )}
          </div>

          {/* SCHEDULED REPORTS */}
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <h3 className="text-lg font-bold mb-3">Scheduled reports (demo)</h3>

            {scheduledReports.length === 0 ? (
              <div className="text-sm text-gray-500">No scheduled reports</div>
            ) : (
              <ul className="divide-y">
                {scheduledReports.map((s) => (
                  <li
                    key={s.id}
                    className="py-3 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-medium">
                        {
                          AVAILABLE_REPORTS.find((r) => r.id === s.report)
                            ?.title
                        }
                      </div>
                      <div className="text-xs text-gray-500">
                        Range: last {s.rangeDays} days • Schedule: {s.cron}
                      </div>
                    </div>
                    <div className="text-xs text-gray-400">
                      {new Date(s.createdAt).toLocaleString()}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* NOTES */}
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <h3 className="text-lg font-bold mb-3">Notes</h3>
            <ul className="list-disc pl-5 text-sm text-gray-700">
              <li>
                Reports use demo data — connect to real analytics in production.
              </li>
              <li>
                Scheduling is demo-only (client-side). Integrate server
                scheduling to automate reports.
              </li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
};

// Small reusable card
const PreviewCard = ({ label, value }) => (
  <div className="p-4 border rounded-lg bg-gray-50">
    <p className="text-xs text-gray-500">{label}</p>
    <p className="text-lg font-semibold">{value}</p>
  </div>
);

// Reusable simple table component
const Table = ({ headers, rows }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-sm">
      <thead className="text-xs text-gray-500 uppercase">
        <tr>
          {headers.map((h, i) => (
            <th key={i} className="pb-2">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} className="border-t">
            {r.map((c, j) => (
              <td key={j} className="py-2">
                {c}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default Reports;
