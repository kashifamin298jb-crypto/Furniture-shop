import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

function enquiry(name = "your bridal furniture collection") {
  return "https://wa.me/923075403101?text=" + encodeURIComponent(
    `Assalam-o-Alaikum! Could you share the pieces included in ${name}, dimensions and delivery times?`
  );
}

function Ornament() {
  return (
    <svg aria-hidden="true" viewBox="0 0 168 32" className="w-40 mx-auto text-[#bc904d]" fill="none" stroke="currentColor">
      <path d="M0 16h60m48 0h60M67 16Q84 14 84 1Q84 14 101 16Q84 18 84 31Q84 18 67 16Z"/>
      <path d="M84 16Q71 15 71 4Q82 5 84 16Q97 15 97 4Q86 5 84 16Q71 17 71 28Q82 27 84 16Q97 17 97 28Q86 27 84 16Z"/>
      <circle cx="84" cy="16" r="3" fill="currentColor"/>
    </svg>
  );
}

function BridalProduct({ product, featured }) {
  const [index, setIndex] = useState(0);
  const dialog = useRef(null);
  const { images = [], name, price, stock, material, dimensions } = product;
  function move(step) {
    setIndex(i => (i + step + images.length) % images.length);
  }

  return (
    <article className={featured ? "grid md:grid-cols-[1.4fr_1fr] gap-7 md:gap-14 items-center" : "space-y-6"}>
      <div className="min-w-0">
        {images.length ? (
          <button type="button" aria-label={`Enlarge ${name}`} onClick={() => dialog.current.showModal()}
            className="relative block w-full overflow-hidden rounded-t-[3rem] cursor-zoom-in bg-[#efe4d5]">
            <img src={images[index]} alt={name} className="w-full aspect-[4/3] object-cover motion-safe:transition-transform duration-700 hover:scale-105" />
            <span className="absolute right-4 bottom-4 rounded-full bg-black/65 text-white text-xs px-4 py-2">
              {index + 1} / {images.length}　↗
            </span>
          </button>
        ) : <div className="bg-[#efe4d5] py-20 text-center">Photo coming soon</div>}
        {images.length > 1 && (
          <div className="flex gap-3 overflow-x-auto py-3">
            {images.map((src, i) => (
              <button key={i} aria-label={`View photo ${i + 1}`} aria-pressed={index === i} onClick={() => setIndex(i)}
                className="shrink-0 cursor-pointer border-2 border-transparent p-0.5 aria-pressed:border-[#996e35]">
                <img src={src} alt="" className="w-20 h-14 object-cover" />
              </button>
            ))}
          </div>
        )}
        <dialog ref={dialog} aria-label={name} className="m-auto bg-transparent text-white backdrop:bg-black/95"
          onKeyDown={e => {
            if (e.key === "ArrowLeft") move(-1);
            if (e.key === "ArrowRight") move(1);
          }}>
          <button onClick={() => dialog.current.close()} className="block ml-auto text-3xl size-11 cursor-pointer" aria-label="Close gallery">×</button>
          <img src={images[index]} alt={name} className="mx-auto max-h-[72dvh] max-w-[90vw] object-contain" />
          {images.length > 1 && (
            <div className="flex items-center justify-center gap-6">
              <button className="size-12 text-2xl cursor-pointer" aria-label="Previous photo" onClick={() => move(-1)}>←</button>
              {index + 1} / {images.length}
              <button className="size-12 text-2xl cursor-pointer" aria-label="Next photo" onClick={() => move(1)}>→</button>
            </div>
          )}
        </dialog>
      </div>
      <div>
        <p className="text-xs uppercase tracking-[.2em] text-[#89632f]">{stock > 0 ? "In stock" : "Out of stock"}</p>
        <h3 className="text-3xl md:text-4xl mt-3 break-words">{name}</h3>
        <p className="text-xl mt-3 mb-5">Rs. {price.toLocaleString("en-PK")}</p>
        {material && <p>Material · {material}</p>}
        {dimensions && <p>Dimensions · {dimensions}</p>}
        <div className="flex flex-wrap items-center gap-5 border-t border-[#dfcbaa] pt-6 mt-6 text-sm">
          <Link to={`/product/${product._id}`} className="bg-[#591b28] hover:bg-[#74263a] rounded-full px-7 py-3.5 text-white">View details →</Link>
          <a href={enquiry(name)} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Ask on WhatsApp ↗</a>
        </div>
      </div>
    </article>
  );
}

export default function BridalSets() {
  const [products, setProducts] = useState([]);
  const [state, setState] = useState("loading");

  useEffect(() => {
    const controller = new AbortController();
    api.get("/products?limit=100", { signal: controller.signal })
      .then(({ data }) => {
        setProducts(data.products.filter(p => p.category === "Bridal Sets" || /bridal/i.test(p.name) || /bridal/i.test(p.description)));
        setState("ready");
      })
      .catch(() => { if (!controller.signal.aborted) setState("error"); });
    return () => controller.abort();
  }, []);

  return (
    <main className="bg-[#fffaf2] text-[#511b25]">
      <section className="relative isolate overflow-hidden bg-[#300810] text-[#fff8e8]">
        <img src="/bridal-hero.jpg" fetchPriority="high" alt="" className="absolute inset-0 -z-20 w-full h-[61%] object-cover object-[84%_center] md:h-full md:object-[60%_center]" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,#300810_40%,transparent_67%)] md:bg-[linear-gradient(90deg,#23030bbd,transparent_68%)]" />
        <div className="max-w-7xl mx-auto px-6 lg:px-14 pt-[clamp(15rem,72vw,23rem)] pb-12 text-center md:text-left md:py-[clamp(5rem,8vw,10rem)]">
          <p className="text-[#f2cf8b] uppercase text-xs tracking-[.28em]">The wedding collection</p>
          <h1 className="text-[clamp(3rem,6.5vw,7rem)] leading-[1.12] mt-5 mb-6">Bridal <em className="text-[#f5d393]">Sets</em></h1>
          <p className="max-w-sm mx-auto md:mx-0 text-base md:text-lg leading-relaxed">From the lights of your shaadi to the first morning in your new home.</p>
          <a href="#collection" className="inline-flex gap-5 mt-8 rounded-full px-7 py-4 bg-[#edcd93] text-[#46101b] font-medium text-sm hover:bg-[#ffe1aa]">Explore the collection <span aria-hidden="true">↓</span></a>
        </div>
      </section>
      <section id="collection" className="scroll-mt-20 max-w-6xl mx-auto px-5 md:px-10 py-14 md:py-20">
        <Ornament />
        <h2 className="text-center text-4xl md:text-5xl mt-4 mb-12">Bridal Furniture</h2>
        {state === "loading" ? <p role="status" className="text-center">Loading collection…</p>
          : state === "error" ? <p role="alert" className="text-center">We couldn’t load the collection. <button className="underline" onClick={() => window.location.reload()}>Try again</button></p>
          : products.length === 0 ? <p className="text-center">No bridal sets are listed yet. <Link className="underline" to="/shop">Browse the shop</Link></p>
          : <div className={products.length > 1 ? "grid md:grid-cols-2 gap-12" : ""}>
              {products.map(p => <BridalProduct key={p._id} product={p} featured={products.length === 1} />)}
            </div>}
      </section>
      <section className="text-center px-6 py-16 bg-[#43111d] text-[#fff7e8] border-y-4 border-double border-[#c69a59]">
        <Ornament />
        <h2 className="mt-5 text-3xl md:text-4xl">Planning for your wedding?</h2>
        <p className="mx-auto max-w-lg leading-relaxed mt-4 mb-7">Share your wedding date, city and room measurements. Ask us what each set includes and when it can arrive.</p>
        <a href={enquiry()} target="_blank" rel="noopener noreferrer" className="inline-block border border-[#edcd93] text-[#edcd93] rounded-full px-6 py-3 hover:bg-white/10">Chat on WhatsApp ↗</a>
      </section>
    </main>
  );
}
