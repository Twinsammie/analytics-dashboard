// src/pages/Products.jsx
import React, { useEffect, useState } from "react";
import * as api from "../api/mockApi";
import ProductEditModal from "../components/ProductEditModal";

const Products = () => {
  const [products, setProducts] = useState([]);
  const [editingName, setEditingName] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const load = () => api.fetchProducts().then((p) => setProducts(p));

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (name) => {
    if (!confirm(`Delete ${name}?`)) return;
    await api.deleteProduct(name);
    load();
  };

  const handleSaved = () => {
    setEditingName(null);
    setShowAddModal(false);
    load();
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* HEADER */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 md:px-6 md:py-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-lg md:text-xl font-semibold text-gray-900">
            Products
          </h2>

          <div className="flex items-center gap-2">
            <button
              onClick={() => alert("Import flow (placeholder)")}
              className="px-3 py-2 text-sm md:text-base bg-gray-100 hover:bg-gray-200 rounded-md"
            >
              Import
            </button>

            <button
              onClick={() => setShowAddModal(true)}
              className="px-3 py-2 text-sm md:text-base bg-blue-600 text-white hover:bg-blue-700 rounded-md"
            >
              Add Product
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="p-4 md:p-6 lg:p-8 overflow-auto">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {products.map((p, i) => (
            <div
              key={i}
              className="bg-white p-4 md:p-5 rounded-lg md:rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow"
            >
              <h3 className="text-base md:text-lg font-semibold text-gray-900 truncate">
                {p.name}
              </h3>

              <p className="text-xs md:text-sm text-gray-500 mt-1">
                {p.sales ?? 0} sales
              </p>

              <p className="mt-2 font-medium text-sm md:text-base text-gray-900">
                {p.revenue ?? ""}
              </p>

              <div className="mt-4 flex items-center gap-2">
                <button
                  onClick={() => setEditingName(p.name)}
                  className="px-3 py-1 text-xs md:text-sm bg-gray-100 hover:bg-gray-200 rounded-md"
                >
                  Edit
                </button>

                <button
                  onClick={() => handleDelete(p.name)}
                  className="px-3 py-1 text-xs md:text-sm bg-red-600 text-white hover:bg-red-700 rounded-md"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* MODALS */}
      {editingName && (
        <ProductEditModal
          productName={editingName}
          onClose={() => setEditingName(null)}
          onSaved={handleSaved}
        />
      )}

      {showAddModal && (
        <ProductEditModal
          onClose={() => setShowAddModal(false)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
};

export default Products;
