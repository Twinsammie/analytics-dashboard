import React, { useEffect, useState } from "react";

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
    date: "Dec 1, 2024",
    amount: "$1,234",
    status: "Completed",
  },
  {
    id: "#12344",
    customer: "Jane Smith",
    date: "Dec 1, 2024",
    amount: "$856",
    status: "Processing",
  },
  {
    id: "#12343",
    customer: "Bob Johnson",
    date: "Nov 30, 2024",
    amount: "$2,341",
    status: "Pending",
  },
  {
    id: "#12342",
    customer: "Alice Brown",
    date: "Nov 30, 2024",
    amount: "$567",
    status: "Completed",
  },
  {
    id: "#12341",
    customer: "Charlie Wilson",
    date: "Nov 29, 2024",
    amount: "$1,890",
    status: "Processing",
  },
];

const mockApi = {
  fetchOrders: async () => [...mockOrders],
  markAllOrdersViewed: async () => {},
  deleteOrder: async (id) => {
    const idx = mockOrders.findIndex((o) => o.id === id);
    if (idx !== -1) mockOrders.splice(idx, 1);
  },
  restoreOrder: async (order) => {
    mockOrders.push(order);
  },
  fetchUnviewedCount: async () => 0,
  fetchOrder: async (id) => mockOrders.find((o) => o.id === id),
  saveOrder: async (id, data) => {
    console.log("Saving order:", id, data);
  },
  createOrder: async (data) => {
    console.log("Creating order:", data);
  },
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

const ConfirmModal = ({
  title,
  description,
  confirmLabel,
  onConfirm,
  onCancel,
}) => (
  <div
    className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
    onClick={onCancel}
  >
    <div
      className="bg-white rounded-lg md:rounded-xl max-w-md w-full p-4 md:p-6"
      onClick={(e) => e.stopPropagation()}
    >
      <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-2 break-words">
        {title}
      </h3>
      <p className="text-sm md:text-base text-gray-600 mb-4 md:mb-6 break-words">
        {description}
      </p>
      <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-3 sm:justify-end">
        <button
          onClick={onCancel}
          className="px-4 py-2 text-sm md:text-base bg-gray-100 hover:bg-gray-200 rounded-lg font-medium"
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          className="px-4 py-2 text-sm md:text-base bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium"
        >
          {confirmLabel}
        </button>
      </div>
    </div>
  </div>
);

const OrderDetailModal = ({ orderId, createMode, onClose, onSaved }) => {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      if (createMode) {
        setOrder({ customer: "", date: "", amount: "", status: "Pending" });
      } else {
        const o = await mockApi.fetchOrder(orderId);
        setOrder(
          o || { customer: "", date: "", amount: "", status: "Pending" }
        );
      }
      setLoading(false);
    };
    load();
  }, [orderId, createMode]);

  const handleSave = async () => {
    if (createMode) {
      await mockApi.createOrder(order);
    } else {
      await mockApi.saveOrder(orderId, order);
    }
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
              {createMode ? "Create Order" : `Order ${orderId}`}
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
          <label className="block">
            <span className="text-xs md:text-sm text-gray-700 font-medium">
              Customer
            </span>
            <input
              type="text"
              value={order?.customer || ""}
              onChange={(e) => setOrder({ ...order, customer: e.target.value })}
              className="mt-1 block w-full px-3 py-2 text-sm md:text-base rounded-md border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </label>

          <label className="block">
            <span className="text-xs md:text-sm text-gray-700 font-medium">
              Date
            </span>
            <input
              type="text"
              value={order?.date || ""}
              onChange={(e) => setOrder({ ...order, date: e.target.value })}
              className="mt-1 block w-full px-3 py-2 text-sm md:text-base rounded-md border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </label>

          <label className="block">
            <span className="text-xs md:text-sm text-gray-700 font-medium">
              Amount
            </span>
            <input
              type="text"
              value={order?.amount || ""}
              onChange={(e) => setOrder({ ...order, amount: e.target.value })}
              className="mt-1 block w-full px-3 py-2 text-sm md:text-base rounded-md border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </label>

          <label className="block">
            <span className="text-xs md:text-sm text-gray-700 font-medium">
              Status
            </span>
            <select
              value={order?.status || "Pending"}
              onChange={(e) => setOrder({ ...order, status: e.target.value })}
              className="mt-1 block w-full px-3 py-2 text-sm md:text-base rounded-md border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="Pending">Pending</option>
              <option value="Processing">Processing</option>
              <option value="Completed">Completed</option>
            </select>
          </label>
        </div>

        <div className="p-4 md:p-6 border-t border-gray-200 flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm md:text-base bg-gray-100 hover:bg-gray-200 rounded-lg font-medium"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 text-sm md:text-base bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
          >
            {createMode ? "Create" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
};

const Orders = ({ setUnviewedCount }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [deleteCandidate, setDeleteCandidate] = useState(null);
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    const o = await mockApi.fetchOrders();
    setOrders(o);
    setLoading(false);
  };

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      await mockApi.markAllOrdersViewed();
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
    const backup = orders.find((o) => o.id === deleteCandidate);
    await mockApi.deleteOrder(deleteCandidate);
    await load();
    toast.add(`Order ${deleteCandidate} deleted`, {
      type: "warn",
      undo: {
        label: "Undo",
        action: async () => {
          if (backup) {
            await mockApi.restoreOrder(backup);
            await load();
            toast.add("Delete undone", { type: "success" });
            const count = await mockApi.fetchUnviewedCount();
            if (typeof setUnviewedCount === "function") setUnviewedCount(count);
          }
        },
      },
    });
    setDeleteCandidate(null);
    const count = await mockApi.fetchUnviewedCount();
    if (typeof setUnviewedCount === "function") setUnviewedCount(count);
  };

  const handleSaved = async () => {
    await load();
    const count = await mockApi.fetchUnviewedCount();
    if (typeof setUnviewedCount === "function") setUnviewedCount(count);
    toast.add("Order saved", { type: "success" });
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-gray-200 px-4 md:px-6 lg:px-8 py-3 md:py-4">
          <h2 className="text-lg md:text-xl font-semibold text-gray-900 truncate">
            Orders
          </h2>
        </header>
        <main className="p-4 md:p-6 lg:p-8">
          <p className="text-sm md:text-base text-gray-600">Loading...</p>
        </main>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <header className="bg-white border-b border-gray-200 px-4 md:px-6 lg:px-8 py-3 md:py-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-lg md:text-xl font-semibold text-gray-900 truncate">
            Orders
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleExport}
              className="px-3 md:px-4 py-2 text-sm md:text-base bg-gray-100 hover:bg-gray-200 rounded-md font-medium whitespace-nowrap"
            >
              Export CSV
            </button>
            <button
              onClick={() => setSelectedOrderId("new")}
              className="px-3 md:px-4 py-2 text-sm md:text-base bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium whitespace-nowrap"
            >
              New Order
            </button>
          </div>
        </div>
      </header>

      <main className="p-4 md:p-6 lg:p-8 overflow-auto">
        <div className="bg-white rounded-lg md:rounded-xl border border-gray-200">
          {/* Mobile: Card View */}
          <div className="block md:hidden divide-y divide-gray-200">
            {orders.map((order) => (
              <div key={order.id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {order.id}
                    </p>
                    <p className="text-xs text-gray-600 truncate">
                      {order.customer}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-1 text-xs font-semibold rounded-full flex-shrink-0 ${
                      order.status === "Completed"
                        ? "bg-green-100 text-green-800"
                        : order.status === "Processing"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">{order.date}</span>
                  <span className="font-semibold text-gray-900">
                    {order.amount}
                  </span>
                </div>
                <div className="flex items-center gap-2 pt-2">
                  <button
                    onClick={() => setSelectedOrderId(order.id)}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    View
                  </button>
                  <button
                    onClick={() => alert(`Edit ${order.id}`)}
                    className="text-xs text-gray-600 hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => confirmDelete(order.id)}
                    className="text-xs text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop: Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Order ID
                  </th>
                  <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-4 lg:px-6 py-4 text-sm font-medium text-gray-900">
                      {order.id}
                    </td>
                    <td className="px-4 lg:px-6 py-4 text-sm text-gray-900 truncate max-w-[150px]">
                      {order.customer}
                    </td>
                    <td className="px-4 lg:px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                      {order.date}
                    </td>
                    <td className="px-4 lg:px-6 py-4 text-sm font-semibold text-gray-900">
                      {order.amount}
                    </td>
                    <td className="px-4 lg:px-6 py-4">
                      <span
                        className={`px-3 py-1 text-xs font-semibold rounded-full ${
                          order.status === "Completed"
                            ? "bg-green-100 text-green-800"
                            : order.status === "Processing"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 lg:px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => setSelectedOrderId(order.id)}
                        className="text-sm mr-2 text-blue-600 hover:underline"
                      >
                        View
                      </button>
                      <button
                        onClick={() => alert(`Edit ${order.id}`)}
                        className="text-sm mr-2 text-gray-600 hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => confirmDelete(order.id)}
                        className="text-sm text-red-600 hover:underline"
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
