// src/components/ProductEditModal.jsx
import React, { useEffect, useState } from "react";
import * as api from "../api/mockApi";

const ProductEditModal = ({ productName, onClose, onSaved }) => {
  const [product, setProduct] = useState({
    name: "",
    sales: 0,
    revenue: "",
    change: "",
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const isNew = !productName;

  useEffect(() => {
    let mounted = true;
    if (productName) {
      setLoading(true);
      api.fetchProductByName(productName).then((p) => {
        if (mounted)
          setProduct(
            p || { name: productName, sales: 0, revenue: "", change: "" }
          );
        setLoading(false);
      });
    }
    return () => (mounted = false);
  }, [productName]);

  const handleChange = (field, value) =>
    setProduct((s) => ({ ...s, [field]: value }));

  const handleSave = async () => {
    setSaving(true);
    try {
      if (isNew) {
        await api.createProduct(product);
      } else {
        await api.updateProduct(productName, product);
      }
      onSaved && onSaved();
      onClose && onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (isNew) {
      onClose && onClose();
      return;
    }
    if (!confirm(`Delete product "${productName}"?`)) return;
    await api.deleteProduct(productName);
    onSaved && onSaved();
    onClose && onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black opacity-30"
        onClick={onClose}
      ></div>
      <div className="bg-white rounded-lg shadow-lg z-10 max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">
            {isNew ? "Add Product" : `Edit ${productName}`}
          </h3>
          <button onClick={onClose} className="text-gray-500">
            Close
          </button>
        </div>

        {loading ? (
          <div>Loading...</div>
        ) : (
          <div className="space-y-3">
            <label className="block">
              <span className="text-sm text-gray-700">Name</span>
              <input
                value={product.name}
                onChange={(e) => handleChange("name", e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-200"
              />
            </label>

            <label className="block">
              <span className="text-sm text-gray-700">Sales</span>
              <input
                type="number"
                value={product.sales}
                onChange={(e) => handleChange("sales", Number(e.target.value))}
                className="mt-1 block w-full rounded-md border-gray-200"
              />
            </label>

            <label className="block">
              <span className="text-sm text-gray-700">Revenue</span>
              <input
                value={product.revenue}
                onChange={(e) => handleChange("revenue", e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-200"
              />
            </label>

            <label className="block">
              <span className="text-sm text-gray-700">Change</span>
              <input
                value={product.change}
                onChange={(e) => handleChange("change", e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-200"
              />
            </label>

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-md"
              >
                {isNew ? "Cancel" : "Delete"}
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className={`px-4 py-2 rounded-md ${
                  saving ? "bg-gray-200" : "bg-blue-600 text-white"
                }`}
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductEditModal;
