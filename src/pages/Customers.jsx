import React, { useEffect, useState } from "react";

// Mock API
const mockCustomers = [
  {
    id: 1,
    name: "John Doe",
    email: "john.doe@example.com",
    phone: "+1 234-567-8900",
    company: "Acme Corp",
  },
  {
    id: 2,
    name: "Jane Smith",
    email: "jane.smith@example.com",
    phone: "+1 234-567-8901",
    company: "TechStart Inc",
  },
  {
    id: 3,
    name: "Bob Johnson",
    email: "bob.johnson@example.com",
    phone: "+1 234-567-8902",
    company: "Global Solutions",
  },
  {
    id: 4,
    name: "Alice Brown",
    email: "alice.brown@example.com",
    phone: "+1 234-567-8903",
    company: "Innovation Labs",
  },
  {
    id: 5,
    name: "Charlie Wilson",
    email: "charlie.wilson@example.com",
    phone: "+1 234-567-8904",
    company: "Digital Agency",
  },
  {
    id: 6,
    name: "Diana Martinez",
    email: "diana.martinez@example.com",
    phone: "+1 234-567-8905",
    company: "Creative Studio",
  },
];

const mockApi = {
  fetchCustomers: async () => mockCustomers,
  fetchCustomer: async (id) =>
    mockCustomers.find((c) => c.id === id || c.email === id),
  updateCustomer: async (id, data) => {
    console.log("Updating customer:", id, data);
  },
};

const CustomerEditModal = ({ customerId, onClose, onSaved }) => {
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const c = await mockApi.fetchCustomer(customerId);
      setCustomer(c || { name: "", email: "", phone: "", company: "" });
      setLoading(false);
    };
    load();
  }, [customerId]);

  const handleSave = async () => {
    await mockApi.updateCustomer(customerId, customer);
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
              Edit Customer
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
              Name
            </span>
            <input
              type="text"
              value={customer?.name || ""}
              onChange={(e) =>
                setCustomer({ ...customer, name: e.target.value })
              }
              className="mt-1 block w-full px-3 py-2 text-sm md:text-base rounded-md border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </label>

          <label className="block">
            <span className="text-xs md:text-sm text-gray-700 font-medium">
              Email
            </span>
            <input
              type="email"
              value={customer?.email || ""}
              onChange={(e) =>
                setCustomer({ ...customer, email: e.target.value })
              }
              className="mt-1 block w-full px-3 py-2 text-sm md:text-base rounded-md border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </label>

          <label className="block">
            <span className="text-xs md:text-sm text-gray-700 font-medium">
              Phone
            </span>
            <input
              type="tel"
              value={customer?.phone || ""}
              onChange={(e) =>
                setCustomer({ ...customer, phone: e.target.value })
              }
              className="mt-1 block w-full px-3 py-2 text-sm md:text-base rounded-md border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </label>

          <label className="block">
            <span className="text-xs md:text-sm text-gray-700 font-medium">
              Company
            </span>
            <input
              type="text"
              value={customer?.company || ""}
              onChange={(e) =>
                setCustomer({ ...customer, company: e.target.value })
              }
              className="mt-1 block w-full px-3 py-2 text-sm md:text-base rounded-md border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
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
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const load = async () => {
    const c = await mockApi.fetchCustomers();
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
      <header className="bg-white border-b border-gray-200 px-4 md:px-6 lg:px-8 py-3 md:py-4">
        <h2 className="text-lg md:text-xl font-semibold text-gray-900 truncate">
          Customers
        </h2>
      </header>

      <main className="p-4 md:p-6 lg:p-8 overflow-auto">
        <div className="bg-white rounded-lg md:rounded-xl border border-gray-200 max-w-4xl mx-auto">
          <ul className="divide-y divide-gray-200">
            {customers.map((c, i) => (
              <li
                key={i}
                className="p-3 md:p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm md:text-base text-gray-900 truncate">
                    {c.name}
                  </p>
                  <p className="text-xs md:text-sm text-gray-500 truncate">
                    {c.email}
                  </p>
                  {c.company && (
                    <p className="text-xs text-gray-400 truncate mt-1">
                      {c.company}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => setEditingId(c.id || c.email)}
                  className="px-3 py-1.5 md:py-2 text-xs md:text-sm bg-gray-100 hover:bg-gray-200 rounded-md font-medium whitespace-nowrap flex-shrink-0 self-start sm:self-auto"
                >
                  Edit
                </button>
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
