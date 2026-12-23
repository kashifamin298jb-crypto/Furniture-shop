import { useState } from "react";
import { useSearchParams } from "react-router-dom";

export default function Request({shipping}) {
  const [params] = useSearchParams();
  const [order,setOrder] = useState(params.get("order")?.match(/^[a-f0-9]{6}$/i)?.[0] || "");
  const [item,setItem] = useState("");
  const [city,setCity] = useState("");
  const [issue,setIssue] = useState("");
  const [invalid,setInvalid] = useState(false);
  const field = "block mt-1 w-full rounded-lg border border-stone-300 bg-white p-3 text-base";
  function send(event) {
    event.preventDefault();
    if (![item,city,...(shipping ? [] : [issue])].every(value=>value.trim())) {
      setInvalid(true);
      return;
    }
    const message = [
      shipping ? "Please confirm delivery charges and timing." :
        "Please review my return request.",
      !shipping && order.trim() && "Order #"+order.trim().replace(/^#/,""),
      "Item – "+item.trim(), "Area – "+city.trim(), issue.trim(),
    ].filter(Boolean).join("\n");
    window.open("https://wa.me/923075403101?text="+encodeURIComponent(message),"_blank","noopener,noreferrer");
    setInvalid(false);
  }
  return <form onSubmit={send} className="bg-cream rounded-2xl p-5 sm:p-7 mt-8 space-y-4 text-sm">
    <h2 className="text-2xl font-heading">{shipping ? "Ask for a delivery quote" : "WhatsApp enquiry"}</h2>
    {!shipping && <label className="block">Order number, if available
      <input className={field} maxLength={25} value={order} onChange={e=>setOrder(e.target.value)}/></label>}
    <label className="block">Furniture and quantity
      <input className={field} required maxLength={120} value={item} onChange={e=>setItem(e.target.value)}/></label>
    <label className="block">City and area
      <input className={field} required maxLength={100} value={city} onChange={e=>setCity(e.target.value)}/></label>
    <label className="block">{shipping ? "Floor, lift or access notes (optional)" : "What happened and when?"}
      <textarea className={field} required={!shipping} rows={3} maxLength={500} value={issue} onChange={e=>setIssue(e.target.value)}/></label>
    {invalid && <p role="alert">Please fill in the required details.</p>}
    {!shipping && <p>WhatsApp enquiries are handled separately. Use the form above for online tracking.</p>}
    <p>Review the draft in WhatsApp, attach photos if needed and tap Send.</p>
    <button className="rounded-full px-5 py-3 bg-emerald-900 text-white">Continue on WhatsApp ↗</button>
  </form>;
}
