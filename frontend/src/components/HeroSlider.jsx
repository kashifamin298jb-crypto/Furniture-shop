import { useEffect, useState } from "react";

import api from "../api/axios";

const defaults = [
  ["1600210492486-724fe5c67fb0", "Living room seating"],
  ["1555041469-a586c61ea9bc", "Green sofa"],
  ["1505693416388-ac5ce068fe85", "Bedroom furniture"],
  ["1616486338812-3dadae4b4ace", "Modern home interior"],
  ["1567538096630-e0c55bd6374c", "Upholstered chair"],
  ["1600607687939-ce8a6c25118c", "Contemporary living space"],
];

export default function HeroSlider() {
  const [photos, setPhotos] = useState(defaults);
  useEffect(() => {
    let active = true;
    api.get("/products/slides").then(({data}) => {
      if (active && data.length) {
        setIndex(0);
        setAutomatic(false);
        setPhotos(data.map(({url}) => [url, "Featured furniture"]));
      }
    }).catch(() => {});
    return () => { active = false; };
  }, []);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const [automatic, setAutomatic] = useState(false);

  useEffect(() => {
    if (paused || photos.length < 2) return;
    const timer = setTimeout(() => {
      setAutomatic(true);
      setIndex((current) => (current + 1) % photos.length);
    }, 10000);
    return () => clearTimeout(timer);
  }, [index, paused, photos]);

  return (
    <div
      role="region"
      aria-label="Furniture gallery"
      className="relative aspect-[4/3] overflow-hidden md:absolute md:inset-y-0 md:right-0 md:w-1/2 md:aspect-auto"
    >
      {photos.map(([id, alt], i) => {
        const previous = i === (index + photos.length - 1) % photos.length;
        return (
          <img
            key={id}
            src={id.startsWith("http") ? id : `/hero/${id}.jpg`}
            alt={alt}
            aria-hidden={i !== index}
            fetchPriority={i === 0 ? "high" : "low"}
            className="absolute inset-0 size-full object-cover motion-reduce:animate-none!"
            style={{
              transform: `translateX(${i === index ? 0 : previous ? -100 : 100}%)`,
              zIndex: i === index ? 2 : previous ? 1 : 0,
              animation: automatic && (previous || i === index)
                ? `${previous ? "hero-exit" : "hero-enter"} 6s linear`
                : "none",
              animationPlayState: paused ? "paused" : "running",
            }}
          />
        );
      })}
      <div className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-between bg-gradient-to-t from-black/60 to-transparent px-5 pt-12 pb-3 lg:px-8">
        <div className="flex">
          {photos.map(([id, alt], i) => (
            <button
              key={id}
              type="button"
              aria-label={`Show ${alt}`}
              aria-pressed={i === index}
              onClick={() => { setAutomatic(false); setIndex(i); }}
              className="flex h-11 cursor-pointer items-center px-1"
            >
              <span className={`h-1 ${i === index ? "w-10 bg-accent" : "w-5 bg-white/75 lg:w-6"}`} />
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-label={paused ? "Play slideshow" : "Pause slideshow"}
          onClick={() => setPaused(!paused)}
          className="grid size-10 cursor-pointer place-items-center rounded-full border border-white/50 bg-black/30 hover:bg-black/60"
        >
          <svg viewBox="0 0 16 16" className="size-4 fill-current" aria-hidden="true">
            <path d={paused ? "M4 2L14 8L4 14Z" : "M3 2h3v12H3zM10 2h3v12h-3z"} />
          </svg>
        </button>
      </div>
    </div>
  );
}
