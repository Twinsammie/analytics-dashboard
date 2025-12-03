// src/pages/Orders.jsx
// updated: true undo on delete via toast undo action

import React, { useEffect, useState } from "react";
import exportToCsv from "../utils/exportCSV";
import * as api from "../api/mockApi";
import OrderDetailModal from "../components/OrderDetailModal";
import ConfirmModal from "../components/ConfirmModal";
import { useToast } from "../components/Toast";

const Orders = ({ setUnviewedCount }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [deleteCandidate, setDeleteCandidate] = useState(null);
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    const o = await api.fetchOrders();
    setOrders(o);
    setLoading(false);
  };

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      await api.markAllOrdersViewed();
      if (mounted && typeof setUnviewedCount === "function")
        setUnviewedCount(0);
      await load();
    };
    init();

    const handler = (e) => {
      const d = e.detail || {};
      if (d.page === "orders" && d.id) {
        setSelectedOrderId(d.id);
      }
    };
    window.addEventListener("navigate-to", handler);

    return () => {
      mounted = false;
      window.removeEventListener("navigate-to", handler);
    };
  }, []);

  const handleExport = () => {
    const rows = orders.map((o) => ({
      id: o.id,
      customer: o.customer,
      date: o.date,
      amount: o.amount,
      status: o.status,
    }));
    exportToCsv("orders.csv", rows);
    toast.add("Orders exported", { type: "info" });
  };

  const confirmDelete = (id) => setDeleteCandidate(id);

  const doDelete = async () => {
    if (!deleteCandidate) return;
    // capture full order for undo
    const backup = orders.find((o) => o.id === deleteCandidate);
    await api.deleteOrder(deleteCandidate);
    await load();
    toast.add(`Order ${deleteCandidate} deleted`, {
      type: "warn",
      undo: {
        label: "Undo",
        action: async () => {
          if (backup) {
            await api.restoreOrder(backup);
            await load();
            toast.add("Delete undone", { type: "success" });
            const count = await api.fetchUnviewedCount();
            if (typeof setUnviewedCount === "function") setUnviewedCount(count);
          }
        },
      },
    });
    setDeleteCandidate(null);
    const count = await api.fetchUnviewedCount();
    if (typeof setUnviewedCount === "function") setUnviewedCount(count);
  };

  const handleSaved = async () => {
    await load();
    const count = await api.fetchUnviewedCount();
    if (typeof setUnviewedCount === "function") setUnviewedCount(count);
    toast.add("Order saved", { type: "success" });
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-8 py-4 theme-transition">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
            Orders
          </h2>
        </header>
        <main className="p-8">Loading...</main>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-8 py-4 theme-transition">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
            Orders
          </h2>
          <div>
            <button
              onClick={handleExport}
              className="mr-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-md"
            >
              Export CSV
            </button>
            <button
              onClick={() => setSelectedOrderId("new")}
              className="px-4 py-2 bg-blue-600 text-white rounded-md"
            >
              New Order
            </button>
          </div>
        </div>
      </header>

      <main className="p-8 overflow-auto">
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Order ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {orders.map((order) => (
                  <tr
                    key={order.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-900"
                  >
                    <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-gray-100">
                      {order.id}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100">
                      {order.customer}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                      {order.date}
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-gray-900 dark:text-gray-100">
                      {order.amount}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          order.status === "Completed"
                            ? "bg-green-100 text-green-800 dark:bg-green-900/20"
                            : order.status === "Processing"
                            ? "bg-blue-100 text-blue-800 dark:bg-blue-900/20"
                            : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => setSelectedOrderId(order.id)}
                        className="text-sm mr-2 text-blue-600"
                      >
                        View
                      </button>
                      <button
                        onClick={() => alert(`Edit ${order.id}`)}
                        className="text-sm mr-2"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => confirmDelete(order.id)}
                        className="text-sm text-red-600"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {selectedOrderId === "new" && (
        <OrderDetailModal
          createMode={true}
          onClose={() => setSelectedOrderId(null)}
          onSaved={handleSaved}
        />
      )}

      {selectedOrderId && selectedOrderId !== "new" && (
        <OrderDetailModal
          orderId={selectedOrderId}
          createMode={false}
          onClose={() => setSelectedOrderId(null)}
          onSaved={handleSaved}
        />
      )}

      {deleteCandidate && (
        <ConfirmModal
          title="Delete order"
          description={`Delete ${deleteCandidate}? This action cannot be undone.`}
          confirmLabel="Delete"
          onCancel={() => setDeleteCandidate(null)}
          onConfirm={doDelete}
        />
      )}
    </div>
  );
};

export default Orders;
