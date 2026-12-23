import ReturnForm from "./ReturnForm";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { information } from "./content";
import { helpLinks } from "./links";
import Questions from "./Questions";
import Request from "./Request";
import TrackOrder from "./TrackOrder";

export default function HelpPage({slug}) {
  const [,title] = helpLinks.find(([path])=>path===slug);
  useEffect(() => {
    window.scrollTo(0,0);
    const previous = document.title;
    document.title = title + " | FurnitureShop Pakistan";
    return () => { document.title = previous; };
  },[title]);
  return <main className="bg-cream pb-10" lang="en-PK">
    <header className="bg-primary text-white pt-12 pb-20">
      <div className="mx-auto max-w-6xl px-5 flex flex-wrap gap-6 justify-between items-center">
        <div>
          <p className="uppercase text-accent tracking-[.22em] text-xs mb-3">FurnitureShop · Customer care</p>
          <h1 className="font-heading text-4xl sm:text-5xl">{title}</h1>
        </div>
      </div>
    </header>
    <div className="max-w-6xl mx-auto px-5 -mt-9 grid gap-6 lg:grid-cols-[1fr_18rem] items-start">
      <div className="bg-white min-w-0 p-5 sm:p-9 rounded-2xl shadow-sm leading-7" key={slug}>
        {information[slug]?.map(([heading,body]) => (
          <section key={heading} className="border-b border-stone-200 pb-6 mb-6 last:mb-0 last:border-0 last:pb-0">
            <h2 className="font-heading text-2xl mb-3">{heading}</h2>
            <p className="text-stone-600">{body}</p>
          </section>
        ))}
        {slug === "returns" && <ReturnForm/>}
        {slug === "returns" && <details className="mt-6 border-t border-stone-200 pt-5">
          <summary className="cursor-pointer text-emerald-900 font-semibold">Prefer WhatsApp or missing your receipt?</summary>
          <Request shipping={false}/>
        </details>}
        {slug === "shipping-info" && <Request shipping/>}
        {slug === "faqs" && <Questions/>}
        {slug === "track-order" && <TrackOrder/>}
      </div>
      <aside className="space-y-5">
        <nav aria-label="Customer care" className="bg-white rounded-2xl p-3 shadow-sm">
          {helpLinks.map(([path,en])=><Link key={path} to={"/"+path} aria-current={path===slug ? "page":undefined}
            className="flex justify-between rounded-xl px-4 py-3 hover:bg-cream aria-current:bg-primary aria-current:text-white">
            {en} <span className="text-accent">→</span></Link>)}
        </nav>
        <div className="bg-white rounded-2xl p-6 shadow-sm text-sm space-y-3">
          <h2 className="font-heading text-xl">Speak to our team</h2>
          <p>Gojra, Toba Tek Singh, Punjab<br/>Mon – Sat · 10 am – 8 pm PKT</p>
          <a className="block underline" href="tel:+923075403101">0307 5403101</a>
          <a className="block underline" href="https://wa.me/923075403101" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>
          <Link className="block underline" to="/contact">Send us a message →</Link>
        </div>
      </aside>
    </div>
  </main>;
}
