// src/pages/Products.jsx (replace existing)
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
      <header className="bg-white border-b border-gray-200 px-8 py-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Products</h2>
          <div>
            <button
              onClick={() => alert("Import flow (placeholder)")}
              className="mr-2 px-4 py-2 bg-gray-100 rounded-md"
            >
              Import
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-md"
            >
              Add Product
            </button>
          </div>
        </div>
      </header>

      <main className="p-8 overflow-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((p, i) => (
            <div key={i} className="bg-white p-4 rounded-lg border">
              <h3 className="font-semibold text-gray-900">{p.name}</h3>
              <p className="text-sm text-gray-500">{p.sales ?? 0} sales</p>
              <p className="font-medium mt-2">{p.revenue ?? ""}</p>
              <div className="mt-4">
                <button
                  onClick={() => setEditingName(p.name)}
                  className="px-3 py-1 bg-gray-100 rounded-md mr-2"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(p.name)}
                  className="px-3 py-1 bg-red-600 text-white rounded-md"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>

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
