import { categories } from "../../categories";
import { useState, useEffect } from "react";
import api from "../../api/axios";

export default function AdminProductForm({ editingProduct, onSaved, onCancel }) {
  const [form, setForm] = useState({
    name: "", trending: false,
    description: "",
    price: "",
    category: "Sofa",
    stock: "",
    material: "",
    dimensions: "",
  });
  const [imageFiles, setImageFiles] = useState([]);
  const [imageUrls, setImageUrls] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (editingProduct) {
      setForm({
        name: editingProduct.name, trending: !!editingProduct.trending,
        description: editingProduct.description,
        price: editingProduct.price,
        category: editingProduct.category,
        stock: editingProduct.stock,
        material: editingProduct.material || "",
        dimensions: editingProduct.dimensions || "",
      });
      setImageUrls(editingProduct.images || []);
    } else {
      setForm({
        name: "", trending: false,
        description: "",
        price: "",
        category: "Sofa",
        stock: "",
        material: "",
        dimensions: "",
      });
      setImageUrls([]);
    }
    setImageFiles([]);
    setError("");
  }, [editingProduct]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Multiple images upload
  const handleImageUpload = async () => {
    if (imageFiles.length === 0) return;
    setUploading(true);
    try {
      const uploaded = [];
      for (const file of imageFiles) {
        const fd = new FormData();
        fd.append("image", file);
        const res = await api.post("/products/upload", fd);
        uploaded.push(res.data.imageUrl);
      }
      setImageUrls((prev) => [...prev, ...uploaded]);
      setImageFiles([]);
    } catch (err) {
      setError(err.response?.data?.error || "Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (index) => {
    setImageUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
        images: imageUrls,
      };

      if (editingProduct) {
        await api.put(`/products/${editingProduct._id}`, payload);
      } else {
        await api.post("/products", payload);
      }
      onSaved();
    } catch (err) {
      setError(err.response?.data?.error || "Save failed");
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
      <h2 className="font-heading text-xl mb-6">
        {editingProduct ? "Edit Product" : "Add New Product"}
      </h2>

      <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-4">
        <label className="md:col-span-2 bg-cream rounded-xl p-4">
          <input type="checkbox" checked={form.trending} onChange={e => setForm({...form, trending:e.target.checked})}/> Show on Home · New Arrivals / Trending Products
        </label>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-1">Name</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-accent"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            required
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-accent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Price</label>
          <input
            name="price"
            type="number"
            value={form.price}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-accent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Stock</label>
          <input
            name="stock"
            type="number"
            value={form.stock}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-accent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Category</label>
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-accent"
          >
            {categories.map(category => <option key={category}>{category}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Material</label>
          <input
            name="material"
            value={form.material}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-accent"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-1">Dimensions</label>
          <input
            name="dimensions"
            value={form.dimensions}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-accent"
          />
        </div>

        {/* Multiple Image Upload */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-1">
            Images (multiple select kar sakte hain)
          </label>
          <div className="flex items-center gap-3 flex-wrap">
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => setImageFiles(Array.from(e.target.files))}
              className="text-sm"
            />
            <button
              type="button"
              onClick={handleImageUpload}
              disabled={imageFiles.length === 0 || uploading}
              className="px-4 py-2 bg-primary text-white rounded-lg text-sm disabled:opacity-40 hover:bg-primary-light transition"
            >
              {uploading
                ? "Uploading..."
                : `Upload ${imageFiles.length || ""} Image(s)`}
            </button>
          </div>

          {imageUrls.length > 0 && (
            <div className="flex flex-wrap gap-3 mt-4">
              {imageUrls.map((url, i) => (
                <div key={i} className="relative">
                  <img
                    src={url}
                    alt={`preview-${i}`}
                    className="w-20 h-20 object-cover rounded-lg border"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {error && <p className="md:col-span-2 text-red-500 text-sm">{error}</p>}

        <div className="md:col-span-2 flex gap-3 pt-2">
          <button
            type="submit"
            className="bg-accent text-primary px-6 py-2 rounded-full font-medium hover:bg-accent-light transition"
          >
            {editingProduct ? "Update Product" : "Add Product"}
          </button>
          {editingProduct && (
            <button
              type="button"
              onClick={onCancel}
              className="border border-gray-300 px-6 py-2 rounded-full hover:bg-gray-50 transition"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}