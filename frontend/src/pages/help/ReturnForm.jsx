import { useEffect, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import { loadOrders, receipts } from "./orderAccess";

async function preparePhoto(file) {
  if (!["image/jpeg","image/png","image/webp"].includes(file.type) || file.size > 12 * 1024 * 1024) {
    throw new Error("Select JPG, PNG or WebP photos up to 12 MB each.");
  }
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    const scale = Math.min(1,1500/Math.max(bitmap.width,bitmap.height));
    canvas.width = Math.max(1,Math.round(bitmap.width*scale));
    canvas.height = Math.max(1,Math.round(bitmap.height*scale));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
    for (const quality of [0.84,0.65,0.45]) {
      const blob = await new Promise(resolve => canvas.toBlob(resolve,"image/jpeg",quality));
      if (blob && blob.size <= 1024*1024) return blob;
    }
    throw new Error("Please choose a smaller photo.");
  } finally {
    bitmap.close();
  }
}

export default function ReturnForm() {
  const {user,loading} = useAuth();
  const [params] = useSearchParams();
  const [source,setSource] = useState(params.get("source"));
  const guest = !user || source === "guest";
  if (loading) return null;
  return <section className="mt-8 rounded-2xl bg-cream p-5 sm:p-7 space-y-4">
    <h2 className="font-heading text-2xl">Request a return review</h2>
    {user ? <div className="flex gap-2 text-sm flex-wrap">
      {["account","guest"].map(tab => <button key={tab} onClick={()=>setSource(tab)}
        className="rounded-full border px-4 py-2 aria-pressed:bg-primary aria-pressed:text-white"
        aria-pressed={guest === (tab==="guest")}>{tab==="guest" ? "Guest orders" : "My account"}</button>)}
    </div> : <Link className="underline" to="/login" state={{from:"/returns"}}>Sign in for account orders</Link>}
    {guest && <p className="text-sm">Guest orders appear on the browser and website used at checkout.</p>}
    <Submission key={guest ? "guest" : user.id} guest={guest} reference={params.get("order")}/>
  </section>;
}

function Submission({guest,reference}) {
  const {state} = useLocation();
  const [orders,setOrders] = useState(null);
  const [id,setId] = useState("");
  const [photos,setPhotos] = useState([]);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [saved,setSaved] = useState(null);
  const [attempt,setAttempt] = useState(0);
  useEffect(()=>{
    const controller = new AbortController();
    const {signal} = controller;
    async function load() {
      try {
        const {data} = await loadOrders(guest,signal);
        if (signal.aborted) return;
        const available = data.filter(order=>order.orderStatus!=="Cancelled");
        const matches = available.filter(o => state?.orderId ? o._id===state.orderId : reference && o._id.endsWith(reference));
        setId(matches.length===1 ? matches[0]._id : "");
        setOrders(available);
      } catch {
        if (!signal.aborted) setError("Could not load orders. Please try again or contact us.");
      }
    }
    load();
    return ()=>controller.abort();
  },[guest,reference,state,attempt]);

  const selected = orders?.find(order=>order._id===id);
  const pending = selected?.returns?.find(r=>r.status==="Pending");
  const input = "w-full block rounded-lg mt-1 bg-white border border-stone-300 p-3 text-base";
  async function submit(event) {
    event.preventDefault();
    if (busy || !selected || pending) return;
    const form = new FormData(event.currentTarget);
    if (!form.get("item").trim() || !form.get("issue").trim()) return setError("Please describe the furniture and the issue.");
    if (photos.length>3) return setError("Choose up to three photos.");
    setBusy(true);
    setError("");
    try {
      if (guest) form.set("tokens",JSON.stringify(receipts()));
      for (const photo of photos) {
        const image = await preparePhoto(photo);
        form.append("photos",image,"return.jpg");
      }
      const {data} = await api.post("/returns/"+(guest?"guest/":"account/")+id,form);
      setSaved(data);
    } catch (err) {
      setError(err.response?.data?.error || (err.isAxiosError ? "Check Track Order before retrying, or contact us." : "Use up to 3 valid JPG, PNG or WebP photos, 12 MB each."));
    } finally { setBusy(false); }
  }
  if (saved) return <div role="status" className="space-y-3">
    <h3 className="text-xl">Return #{saved.id.slice(-8)} submitted</h3>
    <p>Pending review · Order #{id.slice(-6)}</p>
    <p>{saved.emailSent ? "Confirmation sent to the checkout email." : "Email confirmation was unavailable. Your request is saved."}</p>
    <Link className="underline" to={"/track-order"+(guest?"?source=guest":"")}>Track return →</Link>
  </div>;
  if (!orders) return error ? <p role="alert">{error} <button className="underline" onClick={()=>{setError("");setAttempt(n=>n+1);}}>Retry</button></p> : <p>Checking orders…</p>;
  if (!orders.length) return <p>No eligible orders here. If you ordered elsewhere or lost your receipt, use WhatsApp below.</p>;
  return <form onSubmit={submit}>
    <fieldset disabled={busy} className="space-y-4 text-sm min-w-0">
      <label className="block">Order
        <select className={input} required value={id} onChange={e=>{setId(e.target.value);setError("");setPhotos([]);}}>
          <option value="">Select an order</option>
          {orders.map(o=><option key={o._id} value={o._id}>#{o._id.slice(-6)} · {new Date(o.createdAt).toLocaleDateString("en-PK")} · {o.orderStatus}</option>)}
        </select>
      </label>
      {pending ? <p>Return #{pending._id.slice(-8)} is pending. <Link className="underline" to={guest?"/track-order?source=guest":"/track-order"}>Track status</Link></p> :
      selected && <div key={id} className="space-y-4">
        {guest && <label className="block">Email used at checkout<input className={input} type="email" name="email" required maxLength={254}/></label>}
        {selected.items && <p>{selected.items.map(i=>i.name+" × "+i.quantity).join(", ")}</p>}
        <label className="block">Furniture and quantity<input name="item" required maxLength={120} className={input}/></label>
        <label className="block">What happened and when?<textarea name="issue" required rows={4} maxLength={1000} className={input}/></label>
        <label className="block border border-dashed border-accent rounded-xl bg-white p-4 cursor-pointer focus-within:ring-2">
          <input type="file" multiple className="sr-only" accept="image/jpeg,image/png,image/webp" onChange={e=>setPhotos(Array.from(e.target.files))}/>
          <span className="font-semibold">＋ Add photos (optional)</span>
          <span className="block">Up to 3 JPG, PNG or WebP files · 12 MB each</span>
          <span className="block break-all">{photos.map(f=>f.name).join(", ")}</span>
        </label>
        <p>Include only the furniture and packaging. Photos are shared with the shop team. Updates go to your checkout email.</p>
        <button className="rounded-full bg-primary text-white px-6 py-3 disabled:opacity-50">{busy?"Submitting…":"Submit return request"}</button>
      </div>}
      {error && <p role="alert" className="text-red-800">{error}</p>}
    </fieldset>
  </form>;
}
