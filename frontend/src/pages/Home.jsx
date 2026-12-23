import { featuredCategories } from "../categories";
import HeroSlider from "../components/HeroSlider";
import { useState } from "react";
import { Link } from "react-router-dom";
import { thumbnail, useProducts } from "../api/useProducts";

export default function Home() {
  const [page, setPage] = useState(1);

  const {products, loading, totalPages, error} = useProducts({page, trending:true});

  return (
    <div>
      {/* HERO SECTION */}
      <section className="relative bg-primary text-white overflow-hidden">
        <div className="store-hero flex items-center max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
          <div className="w-full md:w-1/2 md:pr-10">
            <div>
              <p className="text-accent uppercase tracking-widest text-sm mb-4">
                Premium Furniture Collection
              </p>
              <h1 className="font-heading text-4xl md:text-6xl leading-tight mb-6">
                Crafted for <span className="text-accent">Elegant</span> Living
              </h1>
              <p className="text-gray-300 text-lg mb-8 max-w-lg">
                Discover timeless furniture pieces that bring warmth and style to your home. Handcrafted with premium materials.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  to="/shop"
                  className="bg-accent text-primary px-8 py-3 rounded-full font-medium hover:bg-accent-light transition"
                >
                  Shop Now
                </Link>
                <Link
                  to="/bridal-sets"
                  className="border border-accent text-accent px-8 py-3 rounded-full font-medium hover:bg-accent hover:text-primary transition"
                >
                  Bridal Sets
                </Link>
              </div>
            </div>
          </div>
        </div>
        <HeroSlider />
      </section>

      {/* CATEGORIES */}
      <section className="py-16 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-heading text-3xl md:text-4xl text-center mb-12">
            Shop by <span className="text-accent">Category</span>
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {featuredCategories.map((cat) => (
              <Link
                key={cat.name}
                to={`/shop?category=${encodeURIComponent(cat.name)}`}
                className="bg-white rounded-xl p-4 text-center hover:shadow-lg transition group"
              >
                <div className="text-4xl mb-2 group-hover:scale-110 transition">{cat.icon}</div>
                <p className="text-sm font-medium text-balance">{cat.name}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* TRENDING PRODUCTS */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-accent uppercase tracking-widest text-sm mb-2">New Arrivals</p>
              <h2 className="font-heading text-3xl md:text-4xl">
                Trending <span className="text-accent">Products</span>
              </h2>
            </div>
            <Link to="/shop" className="text-accent hover:underline text-sm font-medium">
              View All →
            </Link>
          </div>

          {loading ? (
            <div aria-label="Loading products" role="status" className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">{[1,2,3,4].map(i => <div key={i} className="h-72 rounded-xl bg-stone-200 motion-safe:animate-pulse"/>)}</div>
          ) : products.length === 0 ? (
            <p className="text-center py-10 text-gray-500">{error ? "Could not load products. Please refresh." : "No products here yet."}</p>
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
                        src={thumbnail(p.images[0])} loading="lazy" decoding="async"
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
                className="px-4 py-2 rounded-lg border border-gray-300 disabled:opacity-40 hover:bg-gray-50 transition"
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
                      : "border border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
                className="px-4 py-2 rounded-lg border border-gray-300 disabled:opacity-40 hover:bg-gray-50 transition"
              >
                Next →
              </button>
            </div>
          )}
        </div>
      </section>

      {/* FEATURES / WHY US */}
      <section className="py-16 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: "🚚", title: "Fast Delivery", desc: "Contact us for timings and delivery charges" },
              { icon: "🛡️", title: "Product Warranty", desc: "Ask about coverage for your selected piece" },
              { icon: "💳", title: "Easy Payments", desc: "COD, JazzCash, EasyPaisa accepted" },
            ].map((f, i) => (
              <div key={i} className="bg-white rounded-xl p-6 text-center shadow-sm">
                <div className="text-4xl mb-3">{f.icon}</div>
                <h3 className="font-heading text-xl mb-2">{f.title}</h3>
                <p className="text-gray-500 text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-20 px-5">
        <div className="max-w-6xl mx-auto">
          <p className="text-center uppercase tracking-[.25em] text-sm text-stone-600">Across Pakistan</p>
          <h2 className="font-heading text-center text-4xl mt-3">Customer <span className="text-accent">Reviews</span></h2>
          <p className="text-center text-sm text-stone-500 mt-3 mb-10">Sample reviews for preview only</p>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[
              ["Muhammad Majeed","Wah Cantt","The sofa fits our living room beautifully, even with the extra chairs."],
              ["Mian Yasin","Lahore","Table ki finishing bohat achi hai. Lakri ka natural rang bilkul meri pasand ka hai."],
              ["Ahsan","Gujranwala","The desk has room for both my screens and still feels compact."],
              ["Mian Waqas","Faisalabad","Almari mein kaafi jagah hai aur darwazay araam se khultay hain."],
              ["Sonu","Karachi","The dining chairs are comfortable enough for long family dinners."],
              ["Muhammad Moaz","Nowshera","Bed ka design saada aur khoobsurat hai. Kamra khula khula lagta hai."],
            ].map(([name,city,quote],i) => (
              <figure key={name} className={`rounded-2xl p-7 flex flex-col gap-5 ${i===1||i===5 ? "bg-primary text-white":"bg-cream"}`}>
                <span aria-hidden="true" className="font-heading text-accent text-6xl h-7">“</span>
                <blockquote className="flex-1 leading-relaxed">{quote}</blockquote>
                <figcaption className="flex gap-3 items-center border-t border-accent/30 pt-5">
                  <span className="rounded-full size-11 grid place-items-center bg-accent text-primary">{name.split(" ").map(word=>word[0]).join("")}</span>
                  <div><strong>{name}</strong><p className="text-sm opacity-75">{city}</p></div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
      <section className="py-16 bg-primary text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="font-heading text-3xl md:text-4xl mb-4">
            Ready to <span className="text-accent">Transform</span> Your Home?
          </h2>
          <p className="text-gray-300 mb-8">
            Browse our collection and find the perfect piece for your space.
          </p>
          <Link
            to="/shop"
            className="inline-block bg-accent text-primary px-8 py-3 rounded-full font-medium hover:bg-accent-light transition"
          >
            Explore Collection
          </Link>
        </div>
      </section>
    </div>
  );
}