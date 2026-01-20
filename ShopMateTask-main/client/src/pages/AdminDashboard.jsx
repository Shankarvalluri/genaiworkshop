import React, { useState, useEffect } from "react";
import axios from "axios";
import { Trash2, Edit, Plus, X } from "lucide-react";

const AdminDashboard = () => {
  const [products, setProducts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isGeneratingDescription, setIsGeneratingDescription] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    stock: "",
    image: ""
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await axios.get("http://localhost:3001/api/products");
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    await axios.delete(`http://localhost:3001/api/products/${id}`);
    fetchProducts();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (editingProduct) {
      await axios.put(`
        http://localhost:3001/api/products/${editingProduct._id}`,
        formData
      );
    } else {
      await axios.post("http://localhost:3001/api/products", formData);
    }

    setIsModalOpen(false);
    setEditingProduct(null);
    setFormData({
      name: "",
      description: "",
      price: "",
      category: "",
      stock: "",
      image: ""
    });

    fetchProducts();
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({
      name: "",
      description: "",
      price: "",
      category: "",
      stock: "",
      image: ""
    });
    setIsModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormData(product);
    setIsModalOpen(true);
  };

  // 🔥 AI DESCRIPTION
  const generateDescription = async () => {
    if (!formData.name || !formData.category) {
      alert("Enter name and category first");
      return;
    }

    setIsGeneratingDescription(true);

    try {
      const res = await axios.post(
        "http://localhost:3001/api/products/generate-description",
        {
          name: formData.name,
          category: formData.category
        }
      );

      setFormData({
        ...formData,
        description: res.data.description
      });
    } catch (err) {
      alert("AI generation failed");
    }

    setIsGeneratingDescription(false);
  };

  return (
    <div className="max-w-7xl mx-auto p-8">
      <div className="flex justify-between mb-6">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <button
          onClick={openAddModal}
          className="bg-black text-white px-4 py-2 rounded flex gap-2"
        >
          <Plus size={18} /> Add Product
        </button>
      </div>

      {/* TABLE */}
      <table className="w-full border">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-3 text-left">Product</th>
            <th>Category</th>
            <th>Price</th>
            <th>Stock</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p._id} className="border-t">
              <td className="p-3 flex gap-3 items-center">
                <img
                  src={p.image || "https://via.placeholder.com/40"}
                  className="w-10 h-10 rounded object-cover"
                  alt=""
                />
                {p.name}
              </td>
              <td>{p.category}</td>
              <td>${p.price}</td>
              <td>{p.stock}</td>
              <td className="flex gap-3 justify-end pr-4">
                <button onClick={() => openEditModal(p)}>
                  <Edit size={18} />
                </button>
                <button onClick={() => handleDelete(p._id)}>
                  <Trash2 size={18} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
          <div className="bg-white p-6 rounded w-[500px]">
            <div className="flex justify-between mb-4">
              <h2 className="text-xl font-semibold">
                {editingProduct ? "Edit Product" : "Add Product"}
              </h2>
              <button onClick={() => setIsModalOpen(false)}>
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <input
                placeholder="Name"
                className="w-full border p-2"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                required
              />

              <input
                placeholder="Category"
                className="w-full border p-2"
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
                required
              />

              {/* AI BUTTON */}
              <button
                type="button"
                onClick={generateDescription}
                disabled={isGeneratingDescription}
                className="text-indigo-600 text-sm"
              >
                {isGeneratingDescription
                  ? "Generating..."
                  : "Generate with AI"}
              </button>

              <textarea
                placeholder="Description"
                rows={3}
                className="w-full border p-2"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                required
              />

              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Price"
                  className="w-full border p-2"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({ ...formData, price: e.target.value })
                  }
                  required
                />
                <input
                  type="number"
                  placeholder="Stock"
                  className="w-full border p-2"
                  value={formData.stock}
                  onChange={(e) =>
                    setFormData({ ...formData, stock: e.target.value })
                  }
                  required
                />
              </div>

              <input
                placeholder="Image URL"
                className="w-full border p-2"
                value={formData.image}
                onChange={(e) =>
                  setFormData({ ...formData, image: e.target.value })
                }
              />

              <button
                type="submit"
                className="bg-black text-white w-full py-2 rounded"
              >
                Save
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;