// src/components/OrderDetailModal.jsx
import React, { useEffect, useState } from "react";
import * as api from "../api/mockApi";

const makeNewOrder = () => {
  const id = `#${Math.floor(Math.random() * 900000) + 10000}`;
  return {
    id,
    customer: "",
    date: new Date().toLocaleDateString(),
    amount: "$0.00",
    status: "Pending",
    items: [{ sku: "ITEM-001", name: "Sample item", qty: 1, price: "$0.00" }],
    notes: "",
    activity: [{ ts: new Date().toISOString(), text: "Order created (new)" }],
    viewed: false,
  };
};

const parseAmount = (s) =>
  Number(String(s || "").replace(/[^0-9.-]+/g, "")) || 0;
const formatAmount = (n) => `$${Number(n || 0).toFixed(2)}`;

const OrderDetailModal = ({
  orderId = null,
  createMode = false,
  onClose,
  onSaved,
}) => {
  const [order, setOrder] = useState(createMode ? makeNewOrder() : null);
  const [loading, setLoading] = useState(!createMode);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (createMode) {
      setOrder(makeNewOrder());
      setLoading(false);
      return;
    }
    if (!orderId) return;
    let mounted = true;
    setLoading(true);
    api.fetchOrder(orderId).then((o) => {
      if (!mounted) return;
      const withExtras = {
        ...(o || {}),
        items: (o && o.items) || [
          {
            sku: "SKU-100",
            name: "Example Item A",
            qty: 1,
            price: o ? o.amount : "$0.00",
          },
        ],
        notes: (o && o.notes) || "",
        activity: (o && o.activity) || [
          { ts: new Date().toISOString(), text: "Order loaded" },
        ],
      };
      setOrder(withExtras);
      setLoading(false);
    });
    return () => (mounted = false);
  }, [orderId, createMode]);

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <div
          className="absolute inset-0 bg-black opacity-30"
          onClick={onClose}
        ></div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg z-10 max-w-md w-full p-6">
          Loading...
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <div
          className="absolute inset-0 bg-black opacity-30"
          onClick={onClose}
        ></div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg z-10 max-w-md w-full p-6">
          <div>Order not found.</div>
          <div className="mt-4 text-right">
            <button
              onClick={onClose}
              className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-md"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleChange = (field, value) =>
    setOrder((prev) => ({ ...prev, [field]: value }));

  const handleItemChange = (idx, field, value) => {
    setOrder((prev) => {
      const items = prev.items.map((it, i) =>
        i === idx ? { ...it, [field]: value } : it
      );
      return { ...prev, items };
    });
  };

  const handleAddItem = () => {
    setOrder((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          sku: `SKU-${Math.floor(Math.random() * 900) + 100}`,
          name: "New item",
          qty: 1,
          price: "$0.00",
        },
      ],
    }));
  };

  const handleRemoveItem = (idx) => {
    setOrder((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== idx),
    }));
  };

  const subtotal = order.items.reduce(
    (s, it) => s + parseAmount(it.price) * (Number(it.qty) || 0),
    0
  );
  const tax = subtotal * 0.07;
  const total = subtotal + tax;

  const handleSave = async () => {
    setSaving(true);
    try {
      const patch = {
        ...order,
        amount: formatAmount(total),
        activity: [
          ...(order.activity || []),
          {
            ts: new Date().toISOString(),
            text: createMode ? "Order created" : "Order updated",
          },
        ],
      };
      if (createMode) {
        await api.createOrder(patch);
      } else {
        await api.updateOrder(order.id, patch);
      }
      onSaved && onSaved();
      onClose && onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (createMode) {
      onClose && onClose();
      return;
    }
    if (!confirm(`Delete order ${order.id}?`)) return;
    await api.deleteOrder(order.id);
    onSaved && onSaved();
    onClose && onClose();
  };

  const addActivity = (text) => {
    setOrder((prev) => ({
      ...prev,
      activity: [
        { ts: new Date().toISOString(), text },
        ...(prev.activity || []),
      ],
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16">
      <div
        className="absolute inset-0 bg-black opacity-30"
        onClick={onClose}
      ></div>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg z-10 max-w-3xl w-full mx-4 p-6 overflow-auto theme-transition">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
              {createMode ? "New Order" : `Order ${order.id}`}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Customer: {order.customer || "(not specified)"}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {order.date}
            </p>
            <p className="text-lg font-bold text-gray-900 dark:text-gray-100 mt-1">
              {order.amount}
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section>
            <h4 className="font-semibold mb-2 text-gray-900 dark:text-gray-100">
              Order items
            </h4>
            <div className="bg-gray-50 dark:bg-gray-900 rounded-md p-3 border border-gray-200 dark:border-gray-700">
              <table className="w-full text-sm">
                <thead className="text-xs text-gray-500 dark:text-gray-400 text-left">
                  <tr>
                    <th className="pb-2">SKU</th>
                    <th className="pb-2">Item</th>
                    <th className="pb-2">Qty</th>
                    <th className="pb-2">Price</th>
                    <th className="pb-2">Total</th>
                    <th className="pb-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((it, i) => (
                    <tr
                      key={i}
                      className="border-t border-gray-200 dark:border-gray-700"
                    >
                      <td className="py-2">
                        <input
                          value={it.sku}
                          onChange={(e) =>
                            handleItemChange(i, "sku", e.target.value)
                          }
                          className="rounded-md border-gray-200 dark:border-gray-700 w-full bg-transparent text-gray-900 dark:text-gray-100"
                        />
                      </td>
                      <td className="py-2">
                        <input
                          value={it.name}
                          onChange={(e) =>
                            handleItemChange(i, "name", e.target.value)
                          }
                          className="rounded-md border-gray-200 dark:border-gray-700 w-full bg-transparent text-gray-900 dark:text-gray-100"
                        />
                      </td>
                      <td className="py-2 w-20">
                        <input
                          type="number"
                          value={it.qty}
                          onChange={(e) =>
                            handleItemChange(i, "qty", Number(e.target.value))
                          }
                          className="rounded-md border-gray-200 dark:border-gray-700 w-full bg-transparent text-gray-900 dark:text-gray-100"
                        />
                      </td>
                      <td className="py-2 w-28">
                        <input
                          value={it.price}
                          onChange={(e) =>
                            handleItemChange(i, "price", e.target.value)
                          }
                          className="rounded-md border-gray-200 dark:border-gray-700 w-full bg-transparent text-gray-900 dark:text-gray-100"
                        />
                      </td>
                      <td className="py-2 w-28">
                        {formatAmount(
                          parseAmount(it.price) * (Number(it.qty) || 0)
                        )}
                      </td>
                      <td className="py-2 w-16">
                        <button
                          onClick={() => handleRemoveItem(i)}
                          className="text-sm text-red-600"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="mt-3 flex gap-2">
                <button
                  onClick={handleAddItem}
                  className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-md"
                >
                  Add item
                </button>
                <button
                  onClick={() => {
                    setOrder((p) => ({
                      ...p,
                      items: p.items.map((it) => ({
                        ...it,
                        price: it.price || "$0.00",
                      })),
                    }));
                  }}
                  className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-md"
                >
                  Normalize prices
                </button>
              </div>
            </div>

            <div className="mt-4 bg-white dark:bg-gray-800 rounded-md p-4 border border-gray-200 dark:border-gray-700">
              <label className="block">
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  Customer
                </span>
                <input
                  value={order.customer}
                  onChange={(e) => handleChange("customer", e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-200 dark:border-gray-700 bg-transparent text-gray-900 dark:text-gray-100"
                />
              </label>

              <label className="block mt-3">
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  Status
                </span>
                <select
                  value={order.status}
                  onChange={(e) => handleChange("status", e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-200 dark:border-gray-700 bg-transparent text-gray-900 dark:text-gray-100"
                >
                  <option>Completed</option>
                  <option>Processing</option>
                  <option>Pending</option>
                  <option>Cancelled</option>
                </select>
              </label>

              <label className="block mt-3">
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  Notes
                </span>
                <textarea
                  value={order.notes}
                  onChange={(e) => handleChange("notes", e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-200 dark:border-gray-700 bg-transparent text-gray-900 dark:text-gray-100"
                  rows={3}
                />
              </label>
            </div>
          </section>

          <aside>
            <div className="bg-white dark:bg-gray-800 rounded-md p-4 border border-gray-200 dark:border-gray-700 mb-4">
              <h5 className="font-semibold text-gray-900 dark:text-gray-100">
                Summary
              </h5>
              <div className="mt-2 text-sm text-gray-700 dark:text-gray-300 space-y-1">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatAmount(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax (7%)</span>
                  <span>{formatAmount(tax)}</span>
                </div>
                <div className="flex justify-between font-bold">
                  <span>Total</span>
                  <span>{formatAmount(total)}</span>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-md p-4 border border-gray-200 dark:border-gray-700 mb-4">
              <h5 className="font-semibold text-gray-900 dark:text-gray-100">
                Activity
              </h5>
              <div className="mt-2 text-xs text-gray-600 dark:text-gray-300 space-y-2 max-h-48 overflow-auto">
                {order.activity && order.activity.length ? (
                  order.activity.map((a, idx) => (
                    <div
                      key={idx}
                      className="border-b border-gray-100 dark:border-gray-700 pb-2"
                    >
                      <div className="text-xs text-gray-400 dark:text-gray-500">
                        {new Date(a.ts).toLocaleString()}
                      </div>
                      <div className="text-sm text-gray-900 dark:text-gray-100">
                        {a.text}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-sm text-gray-400">No activity</div>
                )}
              </div>

              <div className="mt-3">
                <input
                  placeholder="Add note to activity"
                  className="rounded-md border-gray-200 dark:border-gray-700 w-full px-2 py-1 bg-transparent text-gray-900 dark:text-gray-100"
                  id="activityInput"
                />
                <div className="mt-2 flex gap-2">
                  <button
                    onClick={() => {
                      const el = document.getElementById("activityInput");
                      if (el && el.value) {
                        addActivity(el.value);
                        el.value = "";
                      }
                    }}
                    className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-md"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <button
                onClick={handleSave}
                disabled={saving}
                className={`px-4 py-2 rounded-md ${
                  saving
                    ? "bg-gray-200 dark:bg-gray-700"
                    : "bg-blue-600 text-white"
                }`}
              >
                {saving
                  ? "Saving..."
                  : createMode
                  ? "Create Order"
                  : "Save changes"}
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 rounded-md bg-red-600 text-white"
              >
                {createMode ? "Cancel" : "Delete order"}
              </button>
              <button onClick={onClose} className="px-4 py-2 rounded-md border">
                Close
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailModal;
