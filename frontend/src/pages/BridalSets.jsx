import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

export default function BridalSets() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState(null); // { images: [], index: 0 }

  useEffect(() => {
    api.get("/products?limit=100")
      .then((res) => {
        const bridal = (res.data.products || []).filter(
          (p) =>
            p.category === "Bridal Sets" ||
            p.name.toLowerCase().includes("bridal") ||
            p.description?.toLowerCase().includes("bridal")
        );
        setProducts(bridal);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const openLightbox = (images, index = 0) => {
    setLightbox({ images, index });
  };

  const closeLightbox = () => setLightbox(null);

  const nextImage = () => {
    setLightbox((prev) => ({
      ...prev,
      index: (prev.index + 1) % prev.images.length,
    }));
  };

  const prevImage = () => {
    setLightbox((prev) => ({
      ...prev,
      index: (prev.index - 1 + prev.images.length) % prev.images.length,
    }));
  };

  return (
    <div className="bg-cream min-h-screen">
      {/* Hero */}
      <section className="bg-primary text-white py-24">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <p className="text-accent uppercase tracking-widest text-sm mb-4">Exclusive Collection</p>
          <h1 className="font-heading text-4xl md:text-6xl mb-6">
            Bridal <span className="text-accent">Sets</span>
          </h1>
          <p className="text-gray-300 text-lg max-w-2xl mx-auto">
            Handcrafted luxury sets for your special day.
          </p>
        </div>
      </section>

      {/* Products */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <p className="text-center py-20">Loading...</p>
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-500 mb-4">Abhi koi Bridal Set available nahi hai.</p>
              <Link to="/shop" className="text-accent hover:underline">Shop se dekhein →</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              {products.map((p) => (
                <div key={p._id} className="bg-white rounded-2xl overflow-hidden shadow-sm">
                  {/* Main image */}
                  <div className="relative group">
                    {p.images?.[0] ? (
                      <img
                        src={p.images[0]}
                        alt={p.name}
                        onClick={() => openLightbox(p.images)}
                        className="w-full h-80 object-cover cursor-pointer group-hover:scale-105 transition duration-500"
                      />
                    ) : (
                      <div className="w-full h-80 bg-gray-100 flex items-center justify-center text-gray-400">
                        No Image
                      </div>
                    )}
                    {p.images?.length > 1 && (
                      <span className="absolute bottom-3 right-3 bg-black/70 text-white text-xs px-2 py-1 rounded-full">
                        📷 {p.images.length} images
                      </span>
                    )}
                  </div>

                  {/* Thumbnails */}
                  {p.images?.length > 1 && (
                    <div className="flex gap-2 p-3 overflow-x-auto">
                      {p.images.map((img, i) => (
                        <img
                          key={i}
                          src={img}
                          alt=""
                          onClick={() => openLightbox(p.images, i)}
                          className="w-16 h-16 object-cover rounded-lg cursor-pointer hover:opacity-80 transition"
                        />
                      ))}
                    </div>
                  )}

                  <div className="p-5">
                    <p className="text-xs text-accent uppercase tracking-wider mb-1">{p.category}</p>
                    <h3 className="font-heading text-xl mb-2">{p.name}</h3>
                    <p className="text-accent font-bold text-lg">Rs. {p.price}</p>
                    <Link
                      to={`/product/${p._id}`}
                      className="inline-block mt-3 text-sm text-primary hover:text-accent transition"
                    >
                      View Details →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox Slider */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center"
          onClick={closeLightbox}
        >
          <button
            onClick={closeLightbox}
            className="absolute top-4 right-4 text-white text-3xl z-10"
          >
            ×
          </button>

          <button
            onClick={(e) => { e.stopPropagation(); prevImage(); }}
            className="absolute left-4 text-white text-4xl z-10"
          >
            ‹
          </button>

          <img
            src={lightbox.images[lightbox.index]}
            alt=""
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-lg"
          />

          <button
            onClick={(e) => { e.stopPropagation(); nextImage(); }}
            className="absolute right-4 text-white text-4xl z-10"
          >
            ›
          </button>

          <div className="absolute bottom-4 text-white text-sm">
            {lightbox.index + 1} / {lightbox.images.length}
          </div>
        </div>
      )}
    </div>
  );
}