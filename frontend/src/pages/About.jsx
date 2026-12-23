import { useRef, useState } from "react";
import { Link } from "react-router-dom";

export default function About() {
  const video = useRef(null);
  const [paused,setPaused] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [failed,setFailed] = useState(false);
  const values = [
    { icon: "✨", title: "Quality Craftsmanship", desc: "Every piece is handcrafted by skilled artisans with attention to detail." },
    { icon: "🌿", title: "Sustainable Materials", desc: "We use responsibly sourced wood and eco-friendly fabrics." },
    { icon: "🤝", title: "Customer First", desc: "Your satisfaction is our priority — from browsing to delivery." },
  ];

  return (
    <div className="bg-cream min-h-screen">
      {/* Hero */}
      <section className="bg-primary text-white">
        <div className="store-hero relative flex w-full items-end overflow-hidden">
          <div className="absolute inset-0">
            {failed ? (
              <img className="size-full object-cover" src="/hero/1600210492486-724fe5c67fb0.jpg" alt="Living room furniture" />
            ) : (
              <>
                <video ref={video} loop src="/workshop.mp4" muted playsInline autoPlay={!paused}
                  poster="/hero/1600210492486-724fe5c67fb0.jpg"
                  className="size-full object-cover object-center" aria-label="Cutting timber, welding metal and polishing wood"
                  onError={() => setFailed(true)} onPause={() => setPaused(true)} onPlay={() => setPaused(false)} />
                <button className="absolute z-10 bottom-3 right-4 rounded-full bg-black/65 border border-white/50 px-4 py-2 text-xs cursor-pointer"
                  onClick={() => {
                    if (paused) video.current.play().catch(() => setPaused(true));
                    else video.current.pause();
                  }}>
                  {paused ? "▶ Play video" : "Ⅱ Pause video"}
                </button>
              </>
            )}
          </div>
          <div className="relative w-full px-6 pt-24 pb-16 md:px-12 md:pb-10 bg-gradient-to-t from-black/90 to-transparent">
            <p className="text-accent uppercase tracking-[.25em] text-xs mb-2">Our Story</p>
            <h1 className="font-heading text-4xl lg:text-6xl mb-3">About Us</h1>
            <p className="text-white/90 max-w-lg">FurnitureShop is dedicated to bringing timeless elegance and comfort into every home.</p>
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-10 items-center">
            <div>
              <p className="text-accent uppercase tracking-widest text-sm mb-2">Since 2020</p>
              <h2 className="font-heading text-3xl md:text-4xl mb-6">
                Crafting <span className="text-accent">Beautiful</span> Spaces
              </h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                We started with a simple mission: to make premium furniture accessible to everyone. Today, we work with local artisans and designers to create pieces that are not just furniture, but statements of style.
              </p>
              <p className="text-gray-600 leading-relaxed">
                From classic sofas to bespoke bridal sets, every item is crafted with care, using the finest materials and sustainable practices.
              </p>
            </div>
            <div>
              <img
                src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800"
                alt="Our workshop"
                className="rounded-2xl shadow-xl w-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-heading text-3xl md:text-4xl text-center mb-12">
            Our <span className="text-accent">Values</span>
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {values.map((v, i) => (
              <div key={i} className="text-center p-6 rounded-xl hover:shadow-lg transition">
                <div className="text-4xl mb-4">{v.icon}</div>
                <h3 className="font-heading text-xl mb-2">{v.title}</h3>
                <p className="text-gray-500 text-sm">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-primary text-white text-center">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="font-heading text-3xl md:text-4xl mb-4">
            Visit Our <span className="text-accent">Showroom</span>
          </h2>
          <p className="text-gray-300 mb-8">
            Experience our collection in person or browse online.
          </p>
          <Link
            to="/shop"
            className="inline-block bg-accent text-primary px-8 py-3 rounded-full font-medium hover:bg-accent-light transition"
          >
            Shop Now
          </Link>
        </div>
      </section>
    </div>
  );
}