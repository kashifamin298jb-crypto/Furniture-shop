import { categories } from "../categories";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../api/axios";

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedCategory = searchParams.get("category") || "";
  const page = Math.max(1, parseInt(searchParams.get("page"), 10) || 1);
  const setPage = (value) => setSearchParams({
    ...(selectedCategory && { category: selectedCategory }),
    page: String(value),
  });

  useEffect(() => {
    setLoading(true);
    const controller = new AbortController();
    api.get("/products", {
      params: { page, limit: 8, category: selectedCategory },
      signal: controller.signal,
    })
      .then((res) => {
        setProducts(res.data.products || []);
        setTotalPages(res.data.totalPages || 1);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        console.error(err);
        setProducts([]);
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [page, selectedCategory]);

  const handleCategory = (cat) => {
    if (cat) setSearchParams({ category: cat });
    else setSearchParams({});
  };

  return (
    <div className="bg-cream min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Heading */}
        <div className="text-center mb-10">
          <p className="text-accent uppercase tracking-widest text-sm mb-2">Our Collection</p>
          <h1 className="font-heading text-4xl md:text-5xl">Shop</h1>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-3 mb-10">
          <button
            onClick={() => handleCategory("")}
            className={`px-5 py-2 rounded-full text-sm font-medium transition ${
              selectedCategory === ""
                ? "bg-primary text-white"
                : "bg-white border border-gray-300 hover:border-accent"
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategory(cat)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition ${
                selectedCategory === cat
                  ? "bg-primary text-white"
                  : "bg-white border border-gray-300 hover:border-accent"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Products */}
        {loading ? (
          <p className="text-center py-20">Loading...</p>
        ) : products.length === 0 ? (
          <p className="text-center py-20 text-gray-500">Koi product nahi hai.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((p) => (
              <Link
                key={p._id}
                to={`/product/${p._id}`}
                className="group bg-white rounded-xl overflow-hidden border border-gray-100 hover:shadow-xl transition"
              >
                <div className="overflow-hidden">
                  {p.images?.[0] ? (
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      className="w-full h-56 object-cover group-hover:scale-105 transition duration-500"
                    />
                  ) : (
                    <div className="w-full h-56 bg-gray-100 flex items-center justify-center text-gray-400">
                      No Image
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <p className="text-xs text-gray-400 uppercase tracking-wider">{p.category}</p>
                  <h3 className="font-heading text-lg mt-1">{p.name}</h3>
                  <p className="text-accent font-bold text-lg mt-2">Rs. {p.price}</p>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-12">
            <button
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              className="px-4 py-2 rounded-lg border border-gray-300 disabled:opacity-40 hover:bg-white transition"
            >
              ← Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`px-4 py-2 rounded-lg transition ${
                  p === page
                    ? "bg-accent text-primary font-bold"
                    : "border border-gray-300 hover:bg-white"
                }`}
              >
                {p}
              </button>
            ))}
            <button
              disabled={page === totalPages}
              onClick={() => setPage(page + 1)}
              className="px-4 py-2 rounded-lg border border-gray-300 disabled:opacity-40 hover:bg-white transition"
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}