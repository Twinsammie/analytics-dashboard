import React, { useEffect, useMemo, useState } from "react";

// Mock Toast Hook
const useToast = () => ({
  add: (message, options) => {
    console.log(message, options);
    alert(message);
  },
});

// Mock API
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
  {
    id: "#12340",
    customer: "Diana Martinez",
    date: "2024-10-15",
    amount: "$432",
    status: "Refunded",
  },
];

const mockApi = {
  fetchOrders: async () => [...mockOrders],
  updateOrder: async (id, data) => {
    const order = mockOrders.find((o) => o.id === id);
    if (order) Object.assign(order, data);
  },
  fetchOrder: async (id) => mockOrders.find((o) => o.id === id),
};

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

const OrderDetailModal = ({ orderId, onClose, onSaved }) => {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const o = await mockApi.fetchOrder(orderId);
      setOrder(o || { customer: "", date: "", amount: "", status: "Pending" });
      setLoading(false);
    };
    load();
  }, [orderId]);

  const handleSave = async () => {
    await mockApi.updateOrder(orderId, order);
    onSaved && onSaved();
    onClose();
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg md:rounded-xl p-4 md:p-6">
          <p className="text-sm md:text-base">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg md:rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 md:p-6 border-b border-gray-200">
          <div className="flex items-start justify-between gap-4">
            <h3 className="text-lg md:text-xl font-bold text-gray-900 break-words">
              Order {orderId}
            </h3>
            <button
              onClick={onClose}
              className="flex-shrink-0 p-2 hover:bg-gray-100 rounded-lg"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>

        <div className="p-4 md:p-6 space-y-3 md:space-y-4">
          <div>
            <span className="text-xs md:text-sm text-gray-700 font-medium">
              Customer
            </span>
            <p className="mt-1 text-sm md:text-base text-gray-900">
              {order?.customer}
            </p>
          </div>
          <div>
            <span className="text-xs md:text-sm text-gray-700 font-medium">
              Date
            </span>
            <p className="mt-1 text-sm md:text-base text-gray-900">
              {order?.date}
            </p>
          </div>
          <div>
            <span className="text-xs md:text-sm text-gray-700 font-medium">
              Amount
            </span>
            <p className="mt-1 text-sm md:text-base text-gray-900 font-semibold">
              {order?.amount}
            </p>
          </div>
          <div>
            <span className="text-xs md:text-sm text-gray-700 font-medium">
              Status
            </span>
            <p className="mt-1">
              <span
                className={`px-3 py-1 text-xs font-semibold rounded-full ${
                  order?.status === "Completed"
                    ? "bg-green-100 text-green-800"
                    : order?.status === "Processing"
                    ? "bg-blue-100 text-blue-800"
                    : order?.status === "Refunded"
                    ? "bg-red-100 text-red-800"
                    : "bg-yellow-100 text-yellow-800"
                }`}
              >
                {order?.status}
              </span>
            </p>
          </div>
        </div>

        <div className="p-4 md:p-6 border-t border-gray-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm md:text-base bg-gray-100 hover:bg-gray-200 rounded-lg font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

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
      const tx = await mockApi.fetchOrders();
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
    const tx = transactions.find((t) => t.id === orderId);
    if (!tx) return;
    const prevStatus = tx.status;
    if (!confirm(`Mark ${orderId} as refunded?`)) return;
    await mockApi.updateOrder(orderId, { status: "Refunded" });
    setRefreshFlag((s) => s + 1);
    toast.add(`Order ${orderId} refunded`, {
      type: "warn",
      undo: {
        label: "Undo",
        action: async () => {
          await mockApi.updateOrder(orderId, { status: prevStatus });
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
        <header className="bg-white border-b border-gray-200 px-4 md:px-6 lg:px-8 py-3 md:py-4">
          <h2 className="text-lg md:text-xl font-semibold text-gray-900 truncate">
            Payments
          </h2>
        </header>
        <main className="p-4 md:p-6 lg:p-8">
          <p className="text-sm md:text-base text-gray-600">
            Loading payments…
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
              Payments
            </h2>
            <p className="text-xs md:text-sm text-gray-500 break-words">
              Transaction overview and refunds
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 md:gap-3">
            <select
              value={range}
              onChange={(e) => setRange(e.target.value)}
              className="px-3 py-2 text-sm md:text-base rounded-md border border-gray-300 focus:ring-2 focus:ring-blue-500"
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
              <option value="365">Last 365 days</option>
            </select>
            <button
              onClick={handleExport}
              className="px-3 md:px-4 py-2 text-sm md:text-base bg-gray-100 hover:bg-gray-200 rounded-md font-medium whitespace-nowrap"
            >
              Export CSV
            </button>
          </div>
        </div>
      </header>

      <main className="p-4 md:p-6 lg:p-8 overflow-auto">
        <div className="max-w-7xl mx-auto space-y-4 md:space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 lg:gap-6">
            <div className="bg-white rounded-lg md:rounded-xl p-4 md:p-6 border border-gray-200">
              <p className="text-xs md:text-sm text-gray-500 truncate">
                Total Volume
              </p>
              <p className="text-lg md:text-xl lg:text-2xl font-bold text-gray-900 truncate">
                $
                {kpis.totalVolume.toLocaleString(undefined, {
                  maximumFractionDigits: 2,
                })}
              </p>
              <p className="text-xs md:text-sm text-gray-400 mt-1 md:mt-2 break-words">
                Across {kpis.totalCount} transactions
              </p>
            </div>

            <div className="bg-white rounded-lg md:rounded-xl p-4 md:p-6 border border-gray-200">
              <p className="text-xs md:text-sm text-gray-500 truncate">
                Processed
              </p>
              <p className="text-lg md:text-xl lg:text-2xl font-bold text-gray-900 truncate">
                {kpis.processed}
              </p>
              <p className="text-xs md:text-sm text-gray-400 mt-1 md:mt-2 break-words">
                Completed payments
              </p>
            </div>

            <div className="bg-white rounded-lg md:rounded-xl p-4 md:p-6 border border-gray-200">
              <p className="text-xs md:text-sm text-gray-500 truncate">
                Refunded
              </p>
              <p className="text-lg md:text-xl lg:text-2xl font-bold text-red-600 truncate">
                {kpis.refunded}
              </p>
              <p className="text-xs md:text-sm text-gray-400 mt-1 md:mt-2 break-words">
                Refunded / cancelled
              </p>
            </div>

            <div className="bg-white rounded-lg md:rounded-xl p-4 md:p-6 border border-gray-200">
              <p className="text-xs md:text-sm text-gray-500 truncate">
                Pending
              </p>
              <p className="text-lg md:text-xl lg:text-2xl font-bold text-gray-900 truncate">
                {kpis.pending}
              </p>
              <p className="text-xs md:text-sm text-gray-400 mt-1 md:mt-2 break-words">
                Awaiting confirmation
              </p>
            </div>
          </div>

          {/* Transactions Table */}
          <div className="bg-white rounded-lg md:rounded-xl p-4 md:p-6 border border-gray-200">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3 md:mb-4 gap-2">
              <h3 className="text-base md:text-lg font-bold text-gray-900 truncate">
                Recent transactions
              </h3>
              <div className="text-xs md:text-sm text-gray-500 whitespace-nowrap">
                Showing last {ranges[range]} days
              </div>
            </div>

            {/* Mobile: Card View */}
            <div className="block md:hidden divide-y divide-gray-200">
              {visible.map((t) => (
                <div key={t.id} className="py-3 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {t.id}
                      </p>
                      <p className="text-xs text-gray-600 truncate">
                        {t.customer}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-1 text-xs font-semibold rounded-full flex-shrink-0 ${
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
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-500">{t.date}</span>
                    <span className="font-semibold text-gray-900">
                      {t.amount}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 pt-1">
                    <button
                      onClick={() => setSelectedOrderId(t.id)}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      View
                    </button>
                    {(t.status || "").toLowerCase() !== "refunded" && (
                      <button
                        onClick={() => handleRefund(t.id)}
                        className="text-xs text-red-600 hover:underline"
                      >
                        Refund
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop: Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-xs md:text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 md:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Transaction
                    </th>
                    <th className="px-3 md:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Customer
                    </th>
                    <th className="px-3 md:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-3 md:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-3 md:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-3 md:px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {visible.map((t) => (
                    <tr key={t.id} className="hover:bg-gray-50">
                      <td className="px-3 md:px-4 lg:px-6 py-3 md:py-4 font-medium text-gray-900 whitespace-nowrap">
                        {t.id}
                      </td>
                      <td className="px-3 md:px-4 lg:px-6 py-3 md:py-4 text-gray-900 truncate max-w-[150px]">
                        {t.customer}
                      </td>
                      <td className="px-3 md:px-4 lg:px-6 py-3 md:py-4 text-gray-500 whitespace-nowrap">
                        {t.date}
                      </td>
                      <td className="px-3 md:px-4 lg:px-6 py-3 md:py-4 font-semibold text-gray-900 whitespace-nowrap">
                        {t.amount}
                      </td>
                      <td className="px-3 md:px-4 lg:px-6 py-3 md:py-4">
                        <span
                          className={`px-2 md:px-3 py-1 text-xs font-semibold rounded-full ${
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
                      <td className="px-3 md:px-4 lg:px-6 py-3 md:py-4 whitespace-nowrap">
                        <button
                          onClick={() => setSelectedOrderId(t.id)}
                          className="text-sm mr-2 md:mr-3 text-blue-600 hover:underline"
                        >
                          View
                        </button>
                        {(t.status || "").toLowerCase() !== "refunded" && (
                          <button
                            onClick={() => handleRefund(t.id)}
                            className="text-sm text-red-600 hover:underline"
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
          onClose={() => setSelectedOrderId(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
};

export default Payments;
