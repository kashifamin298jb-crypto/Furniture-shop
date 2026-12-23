import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { answers } from "./faq";
import { greeting, interpret, languageOf } from "./assistantLogic";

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
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState("en");
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState(false);
  const log = useRef(null);
  const trigger = useRef(null);
  const ur = lang !== "en";
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  const mic = useRef(null);
  const [listening, setListening] = useState(false);
  useEffect(() => () => mic.current?.abort(), []);
  function listen() {
    if (mic.current) return mic.current.stop();
    const recognition = new Speech();
    mic.current = recognition;
    recognition.lang = ur ? "ur-PK" : "en-US";
    recognition.onresult = e => ask(e.results[0][0].transcript, true);
    recognition.onerror = e => {
      if (e.error !== "aborted") setMessages(old => [...old,{body:ur ? "آواز نہیں ملی۔ مائیک چیک کریں یا لکھیں۔" : "Check microphone access or type your question."}]);
    };
    recognition.onend = () => { mic.current = null; setListening(false); };
    try { recognition.start(); setListening(true); }
    catch { recognition.onerror({}); recognition.onend(); }
  }

  useEffect(() => {
    if (open) log.current.scrollTop = log.current.scrollHeight;
  }, [messages, open, busy]);

  function close() {
    mic.current?.abort();
    setOpen(false);
    trigger.current?.focus();
  }

  async function ask(input, voice = false) {
    const text = input.trim();
    if (!text || busy) return;
    const language = languageOf(text, lang);
    setLang(language);
    const pick = (english, roman, script) => language === "script" ? script : language === "ur" ? roman : english;
    const { intent, category, maxPrice } = interpret(text);
    setMessages(old => [...old.slice(-18), { question: text }]);
    setBusy(true);
    const reply = (body, extra = {}) => {
      if (greeting(text)) body = pick(/hello|^hi\b|hey/i.test(text) ? "Hello! " : "Wa Alaikum Assalam! ", "Wa Alaikum Assalam! ", "وعلیکم السلام! ") + body;
      setMessages(old => [...old, { body, ...extra }]);
      if (voice && extra.path && /\b(open|go to|kholo|khol do)\b|کھول/i.test(text)) {
        setOpen(false);
        navigate(extra.path);
      }
      if (voice && window.speechSynthesis && window.SpeechSynthesisUtterance) {
        const speech = new SpeechSynthesisUtterance(body + (extra.products?.[0] ? " " + extra.products[0].name + ", Rs. " + extra.products[0].price : ""));
        speech.lang = language === "en" ? "en-US" : "ur-PK";
        window.speechSynthesis.speak(speech);
      }
    };
    try {
      if (Object.hasOwn(answers,intent)) {
        const [path,...options] = answers[intent];
        reply(pick(...options), {path,label:pick("Open page","Page kholein","صفحہ کھولیں")});
      } else if (intent === "greeting") {
        reply(pick("How can I help you today?", "Main aap ki kya madad kar sakta hoon?", "میں آپ کی کیا مدد کر سکتا ہوں؟"));
      } else if (intent === "orders") {
        const tokens = user ? [] : JSON.parse(localStorage.getItem("guestReceipts") || "[]");
        const { data } = user
          ? await api.get("/orders/my")
          : tokens.length ? await api.post("/orders/guest-status", { tokens }) : { data: [] };
        if (!data.length) {
          reply(user ? pick("No orders linked to your account.", "Aap ke account mein koi order nahi mila.", "آپ کے اکاؤنٹ میں کوئی آرڈر نہیں ملا۔")
            : pick("Sign in for account orders. For guest orders, use the browser you ordered from or contact us on WhatsApp.",
              "Account ke orders ke liye login karein. Guest order ke liye wahi browser kholein ya WhatsApp par rabta karein.", "لاگ ان کریں یا وہی براؤزر کھولیں جس سے آرڈر دیا تھا۔"),
            user ? {} : { path: "/login", label: "Login" });
          return;
        }
        reply(user ? pick("Your latest orders", "Aap ke haal hi ke orders", "آپ کے حالیہ آرڈرز")
          : pick("Guest orders on this browser. Sign in for account orders.", "Is browser ke guest orders. Account ke liye login karein.", "اس براؤزر کے مہمان آرڈرز۔"), {
          orders: data.slice(0, user ? 3 : 20).map(({ _id, orderStatus, paymentStatus, createdAt }) => ({
            id: _id.slice(-6), orderStatus, paymentStatus, date: new Date(createdAt).toLocaleDateString("en-GB")
          })),
          path: user ? "/my-orders" : "/login",
          label: user ? pick("All orders", "Saare orders", "تمام آرڈرز") : "Login",
        });
      } else if (intent === "products") {
        const { data } = await api.get("/products", { params: { category, maxPrice, limit: 3, inStock: true } });
        const budget = maxPrice ? " · ≤ Rs. " + maxPrice.toLocaleString("en-US") : "";
        reply((data.products.length ? pick("In stock", "Available hain", "دستیاب مصنوعات") : pick("No matching items in stock.", "Is waqt koi match nahi mila.", "کوئی چیز نہیں ملی۔ واٹس ایپ پر رابطہ کریں۔")) + budget, {
          products: data.products, path: category === "Bridal Sets" ? "/bridal-sets" : "/shop" + (category ? "?category=" + encodeURIComponent(category) : ""),
          label: pick("Browse collection", "Collection dekhein", "کلیکشن دیکھیں"),
        });
      } else if (intent === "budget") {
        reply(pick("Type a category and budget, e.g. Sofa under 50k.", "Category aur budget likhein, jaise 50 hazar tak sofa dikhao.", "قسم اور بجٹ لکھیں، مثلاً ۵۰ ہزار تک صوفہ۔"));
      } else if (intent === "support") {
        reply(pick("Please message our team on WhatsApp to confirm the details.", "Tafseel ke liye hamari team se WhatsApp par rabta karein.", "تفصیل کے لیے ہماری ٹیم سے واٹس ایپ پر رابطہ کریں۔"), {path:"/contact",label:pick("Contact us","Rabta karein","رابطہ کریں")});
      } else if (intent === "delivery") {
        reply(pick("Tap WhatsApp below to talk to the shop. For delivery rates and timing, mention your city and product.",
          "Neeche WhatsApp par rabta karein. Delivery ka kharcha aur waqt poochne ke liye shehar aur product batayein.", "واٹس ایپ پر رابطہ کریں اور اپنا شہر اور پروڈکٹ بتائیں۔"));
      } else {
        reply(pick("I can’t confirm that here. If an admin is unavailable, please send your question on WhatsApp.",
          "Is ki tasdeeq nahi kar sakta. Agar admin available nahi hain to WhatsApp par rabta karein.",
          "میں اس کی تصدیق نہیں کر سکتا۔ اگر ایڈمن دستیاب نہیں تو واٹس ایپ پر رابطہ کریں۔"));
      }
    } catch (error) {
      if (error.response?.status === 401) reply(pick("Please sign in again.", "Dobara login karein.", "دوبارہ لاگ ان کریں۔"), { path: "/login", label: "Login" });
      else reply(pick("Unable to load details. Try again or use WhatsApp.", "Details nahi mil sakeen. Dobara koshish ya WhatsApp karein.", "دوبارہ کوشش کریں یا واٹس ایپ پر رابطہ کریں۔"));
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
            <button className="cursor-pointer border border-white/30 rounded-full px-3 py-1 text-xs" onClick={() => setLang(ur ? "en" : "ur")}>{ur ? "English" : "اردو"}</button>
            <button autoFocus aria-label="Close chat" onClick={close} className="text-2xl cursor-pointer">×</button>
          </header>
          <div ref={log} role="log" className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-3 break-words">
            <p className="bg-white p-3 rounded-xl">{ur ? "Assalam-o-Alaikum! Furniture dhoondna hai ya order ka status dekhna hai?" : "Welcome! I can find furniture within your budget or check your order status."}</p>
            {messages.map((m, i) => m.question ? (
              <p key={i} className="ml-auto w-fit max-w-[90%] rounded-xl bg-primary text-white px-3 py-2">{m.question}</p>
            ) : (
              <div key={i} className="rounded-xl bg-white p-3 space-y-2">
                <p dir="auto">{m.body}</p>
                {m.orders?.map(o => (
                  <div key={o.id} className="border-t border-gray-200 pt-2">
                    <p>#{o.id} · {o.date}</p>
                    <strong>{o.orderStatus}</strong> · Payment {o.paymentStatus}
                  </div>
                ))}
                {m.products?.map(p => (
                  <Link key={p._id} onClick={close} to={"/product/" + p._id} className="flex items-center gap-3 hover:underline">
                    {p.images?.[0] && <img src={p.images[0]} alt="" className="size-14 rounded-lg object-cover" />}
                    <span>{p.name}<br/><b>Rs. {p.price.toLocaleString("en-US")}</b><br/>{[p.material,p.dimensions].filter(Boolean).join(" · ")}</span>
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
            {Speech && <button type="button" disabled={busy} aria-label={listening ? "Stop listening" : "Voice input"} onClick={listen} className="rounded-full bg-cream px-2">{listening ? "■" : "🎙"} {ur ? "UR":"EN"}</button>}
            <input dir="auto" name="message" maxLength={180} disabled={busy || listening} aria-label="Message" placeholder={ur ? "Yahan likhein…" : "Type a message…"} className="min-w-0 flex-1 px-2 text-base" />
            <button disabled={busy || listening} aria-label="Send" className="rounded-full bg-primary text-accent text-xl size-10 cursor-pointer">↑</button>
          </form>
        </section>
      )}
    </div>
  );
}
