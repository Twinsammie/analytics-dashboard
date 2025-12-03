import React, { useEffect, useMemo, useState } from "react";
import * as api from "../api/mockApi";
import exportToCsv from "../utils/exportCSV";

/*
 Reports page
 - Allows generation of a few built-in reports (Sales summary, Top products, Customer list)
 - Generate produces a CSV (download) using exportToCsv
 - Schedule adds a simple scheduled-report entry stored in local component state (demo)
*/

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

  const cutoff = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - rangeDays);
    return d;
  }, [rangeDays]);

  const filteredOrders = useMemo(
    () =>
      orders.filter((o) => {
        try {
          const od = new Date(o.date);
          if (isNaN(od)) return true;
          return od >= cutoff;
        } catch {
          return true;
        }
      }),
    [orders, cutoff]
  );

  const generateReport = async () => {
    setRunning(true);
    try {
      if (selectedReport === "sales_summary") {
        const totalRevenue = filteredOrders.reduce(
          (s, o) =>
            s + (Number(String(o.amount || "").replace(/[^0-9.-]+/g, "")) || 0),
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
      } else if (selectedReport === "top_products") {
        // rely on products list; if revenue missing, estimate
        const rows = products.map((p) => ({
          product: p.name,
          sales: p.sales ?? 0,
          revenue: p.revenue ?? "-",
        }));
        exportToCsv("report-top-products.csv", rows);
      } else if (selectedReport === "customers") {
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
    const id = `s${Date.now()}`;
    const entry = {
      id,
      report: selectedReport,
      rangeDays,
      cron: "daily",
      createdAt: new Date().toISOString(),
    };
    setScheduledReports((s) => [entry, ...s]);
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-gray-200 px-8 py-4">
          <h2 className="text-xl font-semibold">Reports</h2>
        </header>
        <main className="p-8">Loading report data…</main>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Reports</h2>
          <p className="text-sm text-gray-500">
            Generate exports and schedule recurring reports
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedReport}
            onChange={(e) => setSelectedReport(e.target.value)}
            className="rounded-md border-gray-200"
          >
            {AVAILABLE_REPORTS.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title}
              </option>
            ))}
          </select>

          <select
            value={String(rangeDays)}
            onChange={(e) => setRangeDays(Number(e.target.value))}
            className="rounded-md border-gray-200"
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
            <option value={365}>Last 365 days</option>
          </select>

          <button
            onClick={generateReport}
            disabled={running}
            className="px-4 py-2 bg-gray-100 rounded-md"
          >
            {running ? "Generating..." : "Generate"}
          </button>
          <button
            onClick={scheduleReport}
            className="px-4 py-2 bg-blue-600 text-white rounded-md"
          >
            Schedule
          </button>
        </div>
      </header>

      <main className="p-8 overflow-auto">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <h3 className="text-lg font-bold mb-3">Report preview</h3>
            <p className="text-sm text-gray-600 mb-4">
              This preview describes the data that will be exported for the
              selected report and date range.
            </p>

            {selectedReport === "sales_summary" && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 border rounded">
                  <p className="text-xs text-gray-500">Total revenue</p>
                  <p className="text-lg font-semibold">
                    $
                    {filteredOrders
                      .reduce(
                        (s, o) =>
                          s +
                          (Number(
                            String(o.amount || "").replace(/[^0-9.-]+/g, "")
                          ) || 0),
                        0
                      )
                      .toFixed(2)}
                  </p>
                </div>
                <div className="p-4 border rounded">
                  <p className="text-xs text-gray-500">Orders</p>
                  <p className="text-lg font-semibold">
                    {filteredOrders.length}
                  </p>
                </div>
                <div className="p-4 border rounded">
                  <p className="text-xs text-gray-500">Avg order</p>
                  <p className="text-lg font-semibold">
                    $
                    {filteredOrders.length
                      ? (
                          filteredOrders.reduce(
                            (s, o) =>
                              s +
                              (Number(
                                String(o.amount || "").replace(/[^0-9.-]+/g, "")
                              ) || 0),
                            0
                          ) / filteredOrders.length
                        ).toFixed(2)
                      : "0.00"}
                  </p>
                </div>
              </div>
            )}

            {selectedReport === "top_products" && (
              <div>
                <p className="text-sm text-gray-600 mb-2">
                  Top products list by revenue / sales (demo data)
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="text-xs text-gray-500 uppercase">
                      <tr>
                        <th className="pb-2">Product</th>
                        <th className="pb-2">Sales</th>
                        <th className="pb-2">Revenue</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((p, i) => (
                        <tr key={i} className="border-t">
                          <td className="py-2">{p.name}</td>
                          <td className="py-2">{p.sales ?? 0}</td>
                          <td className="py-2">{p.revenue ?? "-"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {selectedReport === "customers" && (
              <div>
                <p className="text-sm text-gray-600 mb-2">List of customers</p>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="text-xs text-gray-500 uppercase">
                      <tr>
                        <th className="pb-2">Name</th>
                        <th className="pb-2">Email</th>
                        <th className="pb-2">Orders</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customers.map((c, i) => (
                        <tr key={i} className="border-t">
                          <td className="py-2">{c.name}</td>
                          <td className="py-2">{c.email ?? "-"}</td>
                          <td className="py-2">{c.orders ?? 0}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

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
                        {AVAILABLE_REPORTS.find((r) => r.id === s.report)
                          ?.title || s.report}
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

          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <h3 className="text-lg font-bold mb-3">Notes</h3>
            <ul className="list-disc pl-5 text-sm text-gray-700">
              <li>
                Reports generated from demo data; in production connect to your
                real analytics or exports endpoint.
              </li>
              <li>
                Scheduling is a demo-only client-side list — connect to a
                server-side scheduler to run reports automatically.
              </li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Reports;
