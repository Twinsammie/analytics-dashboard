import React, { useEffect, useState } from "react";
import * as api from "../api/mockApi";
import CustomerEditModal from "../components/CustomerEditModal";

/*
  Customers page - listens for search navigation events and opens edit modal when requested.
*/

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const load = async () => {
    const c = await api.fetchCustomers();
    setCustomers(c);
  };

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      await load();
    };
    init();

    const handler = (e) => {
      const d = e.detail || {};
      if (d.page === "customers" && d.id) {
        // d.id might be email or id - we just open modal with that identifier
        setEditingId(d.id);
      }
    };
    window.addEventListener("navigate-to", handler);

    return () => {
      mounted = false;
      window.removeEventListener("navigate-to", handler);
    };
  }, []);

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-8 py-4">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
          Customers
        </h2>
      </header>
      <main className="p-8 overflow-auto">
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
          <ul className="divide-y divide-gray-200 dark:divide-gray-700">
            {customers.map((c, i) => (
              <li key={i} className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900 dark:text-gray-100">
                    {c.name}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {c.email}
                  </p>
                </div>
                <div>
                  <button
                    onClick={() => setEditingId(c.id || c.email)}
                    className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-md"
                  >
                    Edit
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </main>

      {editingId && (
        <CustomerEditModal
          customerId={editingId}
          onClose={() => {
            setEditingId(null);
            load();
          }}
          onSaved={() => load()}
        />
      )}
    </div>
  );
};

export default Customers;
