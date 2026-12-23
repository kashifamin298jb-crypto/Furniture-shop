import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { loadOrders } from "./orderAccess";

export default function TrackOrder() {
  const {user, loading} = useAuth();
  const [params] = useSearchParams();
  const [source, setSource] = useState(params.get("source"));
  const guest = !user || source === "guest";
  if (loading) return null;
  return <>
    {user && <div className="flex flex-wrap gap-2 mb-6">
      {["account","guest"].map(type => <button key={type} aria-pressed={guest === (type === "guest")}
        className="rounded-full px-4 py-2 border border-stone-300 aria-pressed:bg-primary aria-pressed:text-white"
        onClick={() => setSource(type)}>
        {type === "guest" ? "Guest orders" : "My account"}
      </button>)}
    </div>}
    {guest && <p className="mb-5">Guest tracking uses the last 20 receipts saved in this browser on this website. Use the same device, browser and website address you used at checkout.</p>}
    {!user && <Link className="underline inline-block mb-6" to="/login" state={{from:"/track-order"}}>Sign in for account orders →</Link>}
    <History key={guest ? "guest" : user.id || user._id} guest={guest} />
  </>;
}

function History({guest}) {
  const [orders,setOrders] = useState([]);
  const [query,setQuery] = useState("");
  const [refresh,setRefresh] = useState(0);
  const [status,setStatus] = useState("loading");
  useEffect(() => {
    const controller = new AbortController();
    const {signal} = controller;
    async function load() {
      try {
        const {data} = await loadOrders(guest,signal);
        if (signal.aborted) return;
        setOrders(data);
        setStatus("ready");
      } catch (error) {
        if (!signal.aborted) setStatus(error.response?.status === 401 ? "expired" : "error");
      }
    }
    load();
    return () => controller.abort();
  }, [guest,refresh]);
  const search = query.trim().replace(/^#/,"").toLowerCase();
  const results = orders.filter(order => order._id.toLowerCase().endsWith(search));
  const steps = ["Processing","Shipped","Delivered"];
  return <div className="space-y-5">
    <div className="flex flex-wrap items-end gap-3">
      <label className="flex-1 min-w-0 text-sm">Filter your orders by ID
        <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="#a123bc" maxLength={25}
          className="block w-full rounded-xl border border-stone-300 p-3 mt-2"/>
      </label>
      <button disabled={status === "loading"} onClick={() => {setStatus("loading");setRefresh(n => n+1);}}
        className="rounded-xl bg-primary text-white text-sm p-3 disabled:opacity-50">Refresh</button>
    </div>
    <div role="status">
      {status === "loading" && "Checking orders…"}
      {status === "expired" && <Link className="underline" to="/login" state={{from:"/track-order"}}>Session expired. Sign in again.</Link>}
      {status === "error" && "Could not load orders. Try Refresh or contact us."}
      {status === "ready" && !results.length && (orders.length ? "No match. Check the last six characters." :
        "No orders found here. If your receipt is missing, contact us with your order reference.")}
    </div>
    {status === "ready" && results.map(order => (
      <article key={order._id} className="border border-stone-200 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap justify-between gap-2">
          <h2 className="font-semibold">Order #{order._id.slice(-6)}</h2>
          <time className="text-sm text-stone-600">{new Date(order.createdAt).toLocaleDateString("en-PK",{dateStyle:"medium",timeZone:"Asia/Karachi"})}</time>
        </div>
        {order.orderStatus === "Cancelled" ? <strong className="text-red-700">Cancelled</strong> :
          <ol className="grid grid-cols-3 gap-1 text-[11px] sm:text-sm">{steps.map((step,i) =>
            <li key={step} aria-current={step === order.orderStatus ? "step" : undefined}
              className={`border-t-4 pt-2 aria-current:font-bold ${i<=steps.indexOf(order.orderStatus) ? "border-accent" : "border-stone-200 text-stone-500"}`}>{step}</li>)}</ol>}
        <p className="text-sm">Payment · {order.paymentStatus}</p>
        {order.returns?.map(request => (
          <section key={request._id} className="rounded-xl bg-cream p-4 text-sm break-words">
            <h3 className="font-semibold">Return #{request._id.slice(-8)} · {request.status}</h3>
            <p className="whitespace-pre-line">{request.response || "The shop is reviewing your request."}</p>
            {request.status === "Approved" && <p>Approval does not confirm a payment. Contact the shop for arrangements.</p>}
          </section>
        ))}
        {order.orderStatus !== "Cancelled" && !order.returns?.some(r=>r.status==="Pending") &&
          <Link className="underline text-sm" to={`/returns?order=${order._id.slice(-6)}&source=${guest ? "guest":"account"}`} state={{orderId:order._id}}>Report a problem</Link>}
      </article>
    ))}
    {!guest && <Link className="inline-block underline" to="/my-orders">View items and totals →</Link>}
  </div>;
}
