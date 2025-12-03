import React, { useEffect, useState } from "react";
import * as api from "../api/mockApi";

/*
  Simple Customer edit/create modal used by Customers page.
*/

const CustomerEditModal = ({ customerId, onClose, onSaved }) => {
  const [customer, setCustomer] = useState({
    id: "",
    name: "",
    email: "",
    orders: 0,
  });
  const [loading, setLoading] = useState(true);
  const isNew = !customerId;

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (!customerId) {
        setCustomer({ id: "", name: "", email: "", orders: 0 });
        setLoading(false);
        return;
      }
      const all = await api.fetchCustomers();
      if (!mounted) return;
      const found =
        all.find((c) => c.id === customerId || c.email === customerId) || null;
      setCustomer(found || { id: customerId, name: "", email: "", orders: 0 });
      setLoading(false);
    };
    load();
    return () => (mounted = false);
  }, [customerId]);

  const handleSave = async () => {
    if (isNew) {
      await api.createCustomer(customer);
    } else {
      await api.updateCustomer(customer.id, customer);
    }
    onSaved && onSaved();
    onClose && onClose();
  };

  const handleDelete = async () => {
    if (isNew) {
      onClose && onClose();
      return;
    }
    if (!confirm(`Delete customer ${customer.name}?`)) return;
    await api.deleteCustomer(customer.id);
    onSaved && onSaved();
    onClose && onClose();
  };

  if (loading) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black opacity-30"
        onClick={onClose}
      ></div>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg z-10 max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">
            {isNew ? "Add Customer" : `Edit ${customer.name}`}
          </h3>
          <button onClick={onClose} className="text-gray-500">
            Close
          </button>
        </div>

        <label className="block mb-2">
          <span className="text-sm text-gray-700 dark:text-gray-300">Name</span>
          <input
            value={customer.name}
            onChange={(e) =>
              setCustomer((s) => ({ ...s, name: e.target.value }))
            }
            className="mt-1 block w-full rounded-md border-gray-200 dark:border-gray-700 bg-transparent text-gray-900 dark:text-gray-100"
          />
        </label>

        <label className="block mb-2">
          <span className="text-sm text-gray-700 dark:text-gray-300">
            Email
          </span>
          <input
            value={customer.email}
            onChange={(e) =>
              setCustomer((s) => ({ ...s, email: e.target.value }))
            }
            className="mt-1 block w-full rounded-md border-gray-200 dark:border-gray-700 bg-transparent text-gray-900 dark:text-gray-100"
          />
        </label>

        <div className="mt-4 flex justify-end gap-2">
          <button
            onClick={handleDelete}
            className="px-3 py-1 bg-red-600 text-white rounded-md"
          >
            {isNew ? "Cancel" : "Delete"}
          </button>
          <button
            onClick={handleSave}
            className="px-3 py-1 bg-blue-600 text-white rounded-md"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default CustomerEditModal;
