import { useState } from "react";
import { Link } from "react-router-dom";
import { helpLinks } from "./links";

const questions = [
  ["Do you deliver to my city in Pakistan?",
    "Yes, we deliver across Pakistan. Send the product name, city and area so our team can confirm charges and timing. Include your tehsil and district for a village.", "shipping-info"],
  ["How do I place an order without an account?",
    "Choose an in-stock item, add it to the cart and open checkout. Fill in your delivery details, select payment and confirm. Save the order number.", "shop"],
  ["Can I pay cash on delivery, JazzCash or EasyPaisa?",
    "Checkout lists all three. Ask us to confirm availability for your order. Choosing a wallet does not transfer money. Never share your PIN or OTP.", "contact"],
  ["Where can I track a guest order?",
    "Use Track Order in the browser used for checkout. If you cleared site data or changed devices, contact the shop with the order reference.", "track-order"],
  ["Can I change my address or cancel?",
    "Send your order number and the change you need as soon as possible. The team will check whether work or dispatch has started.", "contact"],
  ["What if my furniture is damaged or incorrect?",
    "Keep the packaging if possible, photograph the problem and submit a return enquiry before arranging transport.", "returns"],
  ["Can I request a custom size, fabric or bridal set?",
    "Send dimensions with units, a reference photo, your city and required date. Confirm the design, price and completion estimate before ordering.", "contact"],
  ["How long is the warranty?",
    "Ask about the exact piece and which parts are covered. Keep your receipt and any written warranty details.", "contact"],
];
export default function Questions() {
  const [query,setQuery] = useState("");
  const matches = questions.filter(row => row.join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  return <>
    <input type="search" className="border border-stone-300 rounded-xl p-4 w-full mb-5" aria-label="Search FAQs"
      placeholder="Search delivery, payment, warranty…"
      value={query} onChange={e=>setQuery(e.target.value)}/>
    {!matches.length && <p role="status">No match. Try another word or contact our team.</p>}
    {matches.map(([q,a,path]) => {
      const link = helpLinks.find(([slug])=>slug===path);
      return <details key={q} className="group border-b border-stone-200 py-5">
        <summary className="flex items-center justify-between gap-4 font-medium cursor-pointer list-none">{q}
          <span aria-hidden="true" className="text-xl group-open:rotate-45">+</span>
        </summary>
        <p className="my-3 text-stone-600">{a}</p>
        <Link to={"/"+path} className="underline">{link ? link[1] : path === "shop" ? "Shop" : "Contact us"} →</Link>
      </details>;
    })}
  </>;
}
