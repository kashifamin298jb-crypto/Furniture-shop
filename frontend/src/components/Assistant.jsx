import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { interpret, languageOf } from "./assistantLogic";

const WhatsApp = ({ ur }) => {
  const intro = ur ? "Salam! Mujhe furniture shop se madad chahiye." : "Hello! I need help with FurnitureShop.";
  return (
    <a className="rounded-full bg-emerald-800 text-white px-4 py-2 text-sm text-center"
      href={"https://wa.me/923075403101?text=" + encodeURIComponent(intro)}
      target="_blank" rel="noopener noreferrer">
      {ur ? "WhatsApp par baat karein ↗" : "Chat on WhatsApp ↗"}
    </a>
  );
};

export default function Assistant() {
  const { user, loading } = useAuth();
  const { pathname } = useLocation();
  if (loading || pathname.startsWith("/admin")) return null;
  return <Chat key={user?.id || "guest"} user={user} />;
}

function Chat({ user }) {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState("en");
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState(false);
  const log = useRef(null);
  const trigger = useRef(null);
  const ur = lang === "ur";

  useEffect(() => {
    if (open) log.current.scrollTop = log.current.scrollHeight;
  }, [messages, open, busy]);

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  async function ask(input) {
    const text = input.trim();
    if (!text || busy) return;
    const language = languageOf(text, lang);
    setLang(language);
    const pick = (english, roman) => language === "ur" ? roman : english;
    const { intent, category, maxPrice } = interpret(text);
    setMessages(old => [...old.slice(-18), { question: text }]);
    setBusy(true);
    const reply = (body, extra = {}) => setMessages(old => [...old, { body, ...extra }]);
    try {
      if (intent === "orders") {
        const tokens = user ? [] : JSON.parse(localStorage.getItem("guestReceipts") || "[]");
        const { data } = user
          ? await api.get("/orders/my")
          : tokens.length ? await api.post("/orders/guest-status", { tokens }) : { data: [] };
        if (!data.length) {
          reply(user ? pick("No orders linked to your account.", "Aap ke account mein koi order nahi mila.")
            : pick("Sign in for account orders. For guest orders, use the browser you ordered from or contact us on WhatsApp.",
              "Account ke orders ke liye login karein. Guest order ke liye wahi browser kholein ya WhatsApp par rabta karein."),
            user ? {} : { path: "/login", label: "Login" });
          return;
        }
        reply(user ? pick("Your latest orders", "Aap ke haal hi ke orders")
          : pick("Guest orders on this browser. Sign in for account orders.", "Is browser ke guest orders. Account ke liye login karein."), {
          orders: data.slice(0, user ? 3 : 20).map(({ _id, orderStatus, paymentStatus, createdAt }) => ({
            id: _id.slice(-6), orderStatus, paymentStatus, date: new Date(createdAt).toLocaleDateString("en-GB")
          })),
          path: user ? "/my-orders" : "/login",
          label: user ? pick("All orders", "Saare orders") : "Login",
        });
      } else if (intent === "products") {
        const { data } = await api.get("/products", { params: { category, maxPrice, limit: 3, inStock: true } });
        const budget = maxPrice ? " · ≤ Rs. " + maxPrice.toLocaleString("en-US") : "";
        reply((data.products.length ? pick("In stock", "Available hain") : pick("No matching items in stock.", "Is waqt koi match nahi mila.")) + budget, {
          products: data.products, path: category === "Bridal Sets" ? "/bridal-sets" : "/shop" + (category ? "?category=" + category : ""),
          label: pick("Browse collection", "Collection dekhein"),
        });
      } else if (intent === "budget") {
        reply(pick("Type a category and budget, e.g. Sofa under 50k.", "Category aur budget likhein, jaise 50 hazar tak sofa dikhao."));
      } else if (intent === "delivery" || intent === "support") {
        reply(pick("Tap WhatsApp below to talk to the shop. For delivery rates and timing, mention your city and product.",
          "Neeche WhatsApp par rabta karein. Delivery ka kharcha aur waqt poochne ke liye shehar aur product batayein."));
      } else {
        reply(pick("Try “Track my order”, “Bridal sets” or “Sofa under 50k”. For other questions, tap WhatsApp.",
          "“Mera order kahan hai”, “Bridal sets” ya “50 hazar tak sofa” likhein. Baqi sawalon ke liye WhatsApp karein."));
      }
    } catch (error) {
      if (error.response?.status === 401) reply(pick("Please sign in again.", "Dobara login karein."), { path: "/login", label: "Login" });
      else reply(pick("Unable to load details. Try again or use WhatsApp.", "Details nahi mil sakeen. Dobara koshish ya WhatsApp karein."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed z-[60] right-4 bottom-4 sm:right-6 sm:bottom-6">
      <button ref={trigger} aria-label="Open Furniture Assistant" aria-expanded={open}
        className={open ? "sr-only" : "grid place-items-center size-14 rounded-full bg-primary text-accent border border-accent shadow-xl cursor-pointer hover:scale-105 transition"}
        onClick={() => setOpen(true)}>
        <svg viewBox="0 0 24 24" width="29" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M21 11.5a9 9 0 0 1-12 8.4L3 21l1.3-5A9 9 0 1 1 21 11.5Z"/>
          <path d="M7 11h2m2 0h2m2 0h2"/>
        </svg>
      </button>
      {open && (
        <section aria-label="Furniture Assistant" onKeyDown={e => e.key === "Escape" && close()}
          className="flex flex-col w-[min(370px,calc(100vw-2rem))] h-[min(570px,calc(100dvh-3rem))] rounded-3xl overflow-hidden shadow-2xl bg-cream border border-black/10 text-sm">
          <header className="flex items-center gap-3 bg-primary text-white p-4">
            <h2 className="text-lg text-accent flex-1">Furniture Assistant</h2>
            <button className="cursor-pointer border border-white/30 rounded-full px-3 py-1 text-xs" onClick={() => setLang(ur ? "en" : "ur")}>{ur ? "English" : "Roman Urdu"}</button>
            <button autoFocus aria-label="Close chat" onClick={close} className="text-2xl cursor-pointer">×</button>
          </header>
          <div ref={log} role="log" className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-3 break-words">
            <p className="bg-white p-3 rounded-xl">{ur ? "Assalam-o-Alaikum! Furniture dhoondna hai ya order ka status dekhna hai?" : "Welcome! I can find furniture within your budget or check your order status."}</p>
            {messages.map((m, i) => m.question ? (
              <p key={i} className="ml-auto w-fit max-w-[90%] rounded-xl bg-primary text-white px-3 py-2">{m.question}</p>
            ) : (
              <div key={i} className="rounded-xl bg-white p-3 space-y-2">
                <p>{m.body}</p>
                {m.orders?.map(o => (
                  <div key={o.id} className="border-t border-gray-200 pt-2">
                    <p>#{o.id} · {o.date}</p>
                    <strong>{o.orderStatus}</strong> · Payment {o.paymentStatus}
                  </div>
                ))}
                {m.products?.map(p => (
                  <Link key={p._id} onClick={close} to={"/product/" + p._id} className="flex items-center gap-3 hover:underline">
                    {p.images?.[0] && <img src={p.images[0]} alt="" className="size-14 rounded-lg object-cover" />}
                    <span>{p.name}<br/><b>Rs. {p.price.toLocaleString("en-US")}</b></span>
                  </Link>
                ))}
                {m.path && <Link onClick={close} className="inline-block underline" to={m.path}>{m.label} →</Link>}
              </div>
            ))}
            {busy && <p>{ur ? "Dekh raha hoon…" : "Checking…"}</p>}
          </div>
          <div className="flex flex-wrap gap-2 px-3 pb-3">
            {(ur ? ["Mera order", "Budget", "Bridal sets", "Delivery"] : ["Track my order", "Budget", "Bridal sets", "Delivery"]).map(q => (
              <button key={q} disabled={busy} className="cursor-pointer rounded-full border border-accent px-3 py-2 text-xs hover:bg-accent/20" onClick={() => ask(q)}>{q}</button>
            ))}
            <WhatsApp ur={ur} />
          </div>
          <form className="flex bg-white p-3 gap-2" onSubmit={e => {
            e.preventDefault();
            ask(e.currentTarget.message.value);
            e.currentTarget.reset();
          }}>
            <input name="message" maxLength={180} disabled={busy} aria-label="Message" placeholder={ur ? "Yahan likhein…" : "Type a message…"} className="min-w-0 flex-1 px-2 text-base" />
            <button disabled={busy} aria-label="Send" className="rounded-full bg-primary text-accent text-xl size-10 cursor-pointer">↑</button>
          </form>
        </section>
      )}
    </div>
  );
}
