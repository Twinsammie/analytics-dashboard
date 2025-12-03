// src/pages/Payments.jsx (updated to provide true undo for refunds)
import React, { useEffect, useMemo, useState } from "react";
import * as api from "../api/mockApi";
import exportToCsv from "../utils/exportCSV";
import OrderDetailModal from "../components/OrderDetailModal";
import { useToast } from "../components/Toast";

const ranges = { 7: 7, 30: 30, 90: 90, 365: 365 };
const parseAmount = (s) => {
  if (!s) return 0;
  return Number(String(s).replace(/[^0-9.-]+/g, "")) || 0;
};

const Payments = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState("30");
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [refreshFlag, setRefreshFlag] = useState(0);
  const toast = useToast();

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      const tx = await api.fetchOrders();
      if (!mounted) return;
      setTransactions(tx);
      setLoading(false);
    };
    load();
    return () => (mounted = false);
  }, [refreshFlag]);

  const cutoff = useMemo(() => {
    const days = ranges[range] || 30;
    const d = new Date();
    d.setDate(d.getDate() - days);
    return d;
  }, [range]);

  const visible = useMemo(
    () =>
      transactions.filter((t) => {
        try {
          const td = new Date(t.date);
          if (isNaN(td)) return true;
          return td >= cutoff;
        } catch {
          return true;
        }
      }),
    [transactions, cutoff]
  );

  const kpis = useMemo(() => {
    const totalVolume = visible.reduce((s, t) => s + parseAmount(t.amount), 0);
    const refunded = visible.filter(
      (t) =>
        (t.status || "").toLowerCase() === "refunded" ||
        (t.status || "").toLowerCase() === "cancelled"
    ).length;
    const pending = visible.filter(
      (t) => (t.status || "").toLowerCase() === "pending"
    ).length;
    const processed = visible.length - refunded - pending;
    return {
      totalVolume,
      refunded,
      pending,
      processed,
      totalCount: visible.length,
    };
  }, [visible]);

  const handleExport = () => {
    const rows = visible.map((t) => ({
      id: t.id,
      customer: t.customer,
      date: t.date,
      amount: t.amount,
      status: t.status,
    }));
    exportToCsv("payments.csv", rows);
    toast.add("Payments exported", { type: "info" });
  };

  const handleRefund = async (orderId) => {
    // capture previous state for undo
    const tx = transactions.find((t) => t.id === orderId);
    if (!tx) return;
    const prevStatus = tx.status;
    if (!confirm(`Mark ${orderId} as refunded?`)) return;
    await api.updateOrder(orderId, { status: "Refunded" });
    setRefreshFlag((s) => s + 1);
    toast.add(`Order ${orderId} refunded`, {
      type: "warn",
      undo: {
        label: "Undo",
        action: async () => {
          await api.updateOrder(orderId, { status: prevStatus });
          setRefreshFlag((s) => s + 1);
          toast.add("Refund undone", { type: "success" });
        },
      },
    });
  };

  const handleSaved = () => setRefreshFlag((s) => s + 1);

  if (loading) {
    return (
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-gray-200 px-8 py-4">
          <h2 className="text-xl font-semibold">Payments</h2>
        </header>
        <main className="p-8">Loading payments…</main>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Payments</h2>
          <p className="text-sm text-gray-500">
            Transaction overview and refunds
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="rounded-md border-gray-200"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="365">Last 365 days</option>
          </select>
          <button
            onClick={handleExport}
            className="px-4 py-2 bg-gray-100 rounded-md"
          >
            Export CSV
          </button>
        </div>
      </header>

      <main className="p-8 overflow-auto">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <p className="text-sm text-gray-500">Total Volume</p>
              <p className="text-2xl font-bold">
                $
                {kpis.totalVolume.toLocaleString(undefined, {
                  maximumFractionDigits: 2,
                })}
              </p>
              <p className="text-sm text-gray-400 mt-2">
                Across {kpis.totalCount} transactions
              </p>
            </div>

            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <p className="text-sm text-gray-500">Processed</p>
              <p className="text-2xl font-bold">{kpis.processed}</p>
              <p className="text-sm text-gray-400 mt-2">Completed payments</p>
            </div>

            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <p className="text-sm text-gray-500">Refunded</p>
              <p className="text-2xl font-bold text-red-600">{kpis.refunded}</p>
              <p className="text-sm text-gray-400 mt-2">Refunded / cancelled</p>
            </div>

            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <p className="text-sm text-gray-500">Pending</p>
              <p className="text-2xl font-bold">{kpis.pending}</p>
              <p className="text-sm text-gray-400 mt-2">
                Awaiting capture or confirmation
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Recent transactions</h3>
              <div className="text-sm text-gray-500">
                Showing last {ranges[range]} days
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Transaction
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Customer
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {visible.map((t) => (
                    <tr key={t.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-medium">{t.id}</td>
                      <td className="px-6 py-4">{t.customer}</td>
                      <td className="px-6 py-4 text-gray-500">{t.date}</td>
                      <td className="px-6 py-4 font-semibold">{t.amount}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            (t.status || "").toLowerCase() === "completed"
                              ? "bg-green-100 text-green-800"
                              : (t.status || "").toLowerCase() === "processing"
                              ? "bg-blue-100 text-blue-800"
                              : (t.status || "").toLowerCase() === "refunded"
                              ? "bg-red-100 text-red-800"
                              : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {t.status || "Unknown"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => setSelectedOrderId(t.id)}
                          className="text-sm mr-3 text-blue-600"
                        >
                          View
                        </button>
                        {(t.status || "").toLowerCase() !== "refunded" && (
                          <button
                            onClick={() => handleRefund(t.id)}
                            className="text-sm text-red-600"
                          >
                            Refund
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      {selectedOrderId && (
        <OrderDetailModal
          orderId={selectedOrderId}
          createMode={false}
          onClose={() => setSelectedOrderId(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
};

export default Payments;
