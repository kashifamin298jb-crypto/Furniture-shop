import ImagePicker from "./ImagePicker";
import { categories } from "../../categories";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import AdminProductForm from "./AdminProductForm";

export default function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingProduct, setEditingProduct] = useState(null);

  const [category, setCategory] = useState("");
  const visibleProducts = category ? products.filter(p => p.category === category) : products;

  const fetchProducts = async () => {
    const res = await api.get("/products?limit=100");
    const all = res.data.products || [];
    for (let page = 2; page <= res.data.totalPages; page++) {
      const { data } = await api.get("/products", { params: { limit: 100, page } });
      all.push(...data.products);
    }
    setProducts(all);
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Product delete karein?")) return;
    try {
      await api.delete(`/products/${id}`);
      fetchProducts();
    } catch (err) {
      alert(err.response?.data?.error || "Delete failed");
    }
  };

  const handleSaved = () => {
    setEditingProduct(null);
    fetchProducts();
  };

  return (
    <div className="bg-cream min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <p className="text-accent uppercase tracking-widest text-sm">Admin Panel</p>
            <h1 className="font-heading text-3xl md:text-4xl">Dashboard</h1>
          </div>
          <ReturnNotifications />
          <Link
            to="/admin/orders"
            className="bg-primary text-white px-5 py-2 rounded-full text-sm hover:bg-primary-light transition"
          >
            📦 View All Orders
          </Link>
        </div>

        <HeroManager />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <p className="text-gray-500 text-sm">Total Products</p>
            <p className="font-heading text-3xl mt-1">{products.length}</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <p className="text-gray-500 text-sm">In Stock</p>
            <p className="font-heading text-3xl mt-1 text-green-600">
              {products.filter((p) => p.stock > 0).length}
            </p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <p className="text-gray-500 text-sm">Out of Stock</p>
            <p className="font-heading text-3xl mt-1 text-red-500">
              {products.filter((p) => p.stock === 0).length}
            </p>
          </div>
        </div>

        {/* Form */}
        <AdminProductForm
          editingProduct={editingProduct}
          onSaved={handleSaved}
          onCancel={() => setEditingProduct(null)}
        />

        {/* Products Table */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 p-6 border-b border-gray-100">
            <h2 className="font-heading text-xl">Products ({visibleProducts.length})</h2>
            <select aria-label="Filter products by category" value={category}
              onChange={e => setCategory(e.target.value)}
              className="max-w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
              <option value="">All categories</option>
              {categories.map(name => <option key={name}>{name}</option>)}
            </select>
          </div>
          {loading ? (
            <p className="p-6 text-gray-500">Loading...</p>
          ) : visibleProducts.length === 0 ? (
            <p className="p-6 text-gray-500">Koi product nahi hai.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 text-left text-xs uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-6 py-3">Image</th>
                    <th className="px-6 py-3">Name</th>
                    <th className="px-6 py-3">Category</th>
                    <th className="px-6 py-3">Price</th>
                    <th className="px-6 py-3">Stock</th>
                    <th className="px-6 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {visibleProducts.map((p) => (
                    <tr key={p._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        {p.images?.[0] ? (
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            className="w-14 h-14 object-cover rounded-lg"
                          />
                        ) : (
                          <div className="w-14 h-14 bg-gray-100 rounded-lg flex items-center justify-center text-xs text-gray-400">
                            No img
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 font-medium">{p.name}</td>
                      <td className="px-6 py-4 text-sm text-gray-500">{p.category}</td>
                      <td className="px-6 py-4 font-medium text-accent">Rs. {p.price}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`text-xs px-2 py-1 rounded-full ${
                            p.stock > 0
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {p.stock > 0 ? `${p.stock} in stock` : "Out of stock"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => setEditingProduct(p)}
                            className="text-xs px-3 py-1 rounded-full border border-gray-300 hover:border-accent hover:text-accent transition"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(p._id)}
                            className="text-xs px-3 py-1 rounded-full border border-red-300 text-red-500 hover:bg-red-50 transition"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
function HeroManager() {
  const [slides, setSlides] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    api.get("/products/slides").then(({data}) => setSlides(data)).catch(() => setError("Could not load slides."));
  }, []);
  async function change(file, id) {
    setBusy(true);
    setError("");
    try {
      if (file) {
        const form = new FormData();
        form.append("image", file);
        const {data} = await api.post("/products/slides", form);
        setSlides(old => [data, ...old]);
      } else {
        await api.delete("/products/slides/" + id);
        setSlides(old => old.filter(s => s._id !== id));
      }
    } catch { setError("Could not update gallery. Please try again."); }
    finally { setBusy(false); }
  }
  return <section className="bg-white p-6 mb-8 rounded-xl space-y-3">
    <h2 className="font-heading text-2xl">Home hero gallery</h2>
    <p className="text-sm text-gray-600">Newest image appears first. Remove all uploads to restore the default gallery.</p>
    <ImagePicker disabled={busy} onSelect={([file]) => change(file)} />
    <p role="status">{busy ? "Updating…" : error}</p>
    <div className="flex flex-wrap gap-4">{slides.map(s => <div key={s._id}>
      <img src={s.url} alt="Hero preview" className="w-36 h-24 object-cover rounded-xl"/>
      <button disabled={busy} className="text-red-700" onClick={() => change(null,s._id)}>Remove</button>
    </div>)}</div>
  </section>;
}

function ReturnNotifications() {
  const [pending,setPending] = useState(null);
  useEffect(()=>{
    const controller = new AbortController();
    function check() {
      api.get("/returns/pending",{signal:controller.signal})
        .then(({data})=>setPending(data.count))
        .catch(()=>setPending(null));
    }
    check();
    const timer = setInterval(check,60000);
    return ()=>{ clearInterval(timer); controller.abort(); };
  },[]);
  return <Link to="/admin/returns" className="rounded-full px-5 py-2 text-sm bg-accent text-primary">
    Return Management <span aria-live="polite">{pending !== null && "· "+pending+" pending"}</span>
  </Link>;
}
