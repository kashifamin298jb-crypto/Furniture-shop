import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";

function Evidence({id,index}) {
  const [url,setUrl] = useState("");
  const [failed,setFailed] = useState(false);
  useEffect(()=>{
    const controller = new AbortController();
    let objectUrl;
    api.get(`/returns/${id}/photos/${index}`,{signal:controller.signal,responseType:"blob"})
      .then(({data})=>{
        if (!controller.signal.aborted) {
          objectUrl = URL.createObjectURL(data);
          setUrl(objectUrl);
        }
      }).catch(()=>{ if (!controller.signal.aborted) setFailed(true); });
    return ()=>{
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  },[id,index]);
  if (!url) return <span>{failed?"Photo unavailable":"Loading photo…"}</span>;
  return <a href={url} target="_blank" rel="noopener noreferrer">
    <img className="size-28 object-cover rounded-lg" src={url} alt={"Return photo "+(index+1)}/>
  </a>;
}

function Review({request,onDecision}) {
  const [response,setResponse] = useState("");
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [show,setShow] = useState(false);
  const {order,status,photoCount,submittedMail,decisionMail} = request;
  const address = order?.shippingAddress || {};
  const mail = status==="Pending" ? submittedMail : decisionMail;
  async function decide(next) {
    if (busy || !response.trim()) return;
    if (!window.confirm(`${next==="Approved"?"Approve":"Reject"} this return and email the customer? This decision is final.`)) return;
    setBusy(true);
    try {
      const {data} = await api.patch("/returns/"+request._id,{status:next,response});
      onDecision(data);
    } catch(err) {
      setError(err.response?.data?.error || "Refresh to check the decision before retrying.");
    } finally { setBusy(false); }
  }
  return <article className="bg-white rounded-2xl p-6 space-y-4 break-words shadow-sm">
    <div className="flex flex-wrap justify-between gap-2">
      <h2 className="font-heading text-2xl">Return #{request._id.slice(-8)}</h2>
      <span className="bg-cream px-4 py-1 rounded-full">{status}</span>
    </div>
    <p>Order #{order?._id.slice(-6)} · {order?.orderStatus} · {new Date(request.createdAt).toLocaleString("en-PK",{timeZone:"Asia/Karachi"})} PKT</p>
    <div className="bg-cream rounded-xl p-4 text-sm space-y-1">
      <p>{address.fullName} · {address.city} · {address.phone || order?.guestPhone}</p>
      <p>{address.email || order?.guestEmail}</p>
      <p>Ordered · {order?.items?.map(item=>item.name+" × "+item.quantity).join(", ")}</p>
    </div>
    <h3 className="font-semibold">{request.item}</h3>
    <p className="whitespace-pre-wrap">{request.issue}</p>
    {photoCount>0 && <div>
      <button className="underline" aria-expanded={show} onClick={()=>setShow(!show)}>{show?"Hide":"View"} photos ({photoCount})</button>
      {show && <div className="flex flex-wrap gap-3 mt-3">{Array.from({length:photoCount},(_,i)=><Evidence key={i} id={request._id} index={i}/>)}</div>}
    </div>}
    {mail && <p className="text-xs">Email to customer · {mail.customer?"Sent":"Failed"} / Admin · {mail.admin?"Sent":"Failed"}</p>}
    {status==="Pending" ? <div className="space-y-3">
      <label className="block text-sm">Reply to customer · Include next steps or reason for rejection. Leave out personal details.
        <textarea disabled={busy} value={response} onChange={e=>setResponse(e.target.value)}
          className="border border-stone-300 mt-2 rounded-lg p-3 w-full" maxLength={600} rows={3}/>
      </label>
      <p className="text-sm">Approval records the decision only. Arrange any refund, exchange or collection separately.</p>
      <div className="flex gap-3">
        {["Approved","Rejected"].map(next=><button key={next} onClick={()=>decide(next)} disabled={busy||!response.trim()}
          className={`rounded-full text-white px-6 py-2 disabled:opacity-40 ${next==="Approved"?"bg-emerald-800":"bg-red-800"}`}>
          {next==="Approved"?"Approve":"Reject"}
        </button>)}
      </div>
      {busy && <p role="status">Saving decision…</p>}
      {error && <p role="alert">{error}</p>}
    </div> : <div className="border-t border-stone-200 pt-4">
      <h3 className="font-semibold">Customer reply · {new Date(request.reviewedAt).toLocaleDateString("en-PK")}</h3>
      <p className="whitespace-pre-wrap">{request.response}</p>
    </div>}
  </article>;
}

export default function AdminReturns() {
  const [status,setStatus] = useState("Pending");
  const [page,setPage] = useState(1);
  const [reload,setReload] = useState(0);
  const [result,setResult] = useState(null);
  const [notice,setNotice] = useState("");
  const key = [status,page,reload].join("-");
  useEffect(()=>{
    const controller = new AbortController();
    api.get("/returns",{params:{status,page},signal:controller.signal}).then(({data})=>{
      if (controller.signal.aborted) return;
      if (!data.requests.length && page>1) setPage(page-1);
      else setResult({...data,key});
    }).catch(()=>{if(!controller.signal.aborted) setResult({error:true,key});});
    return ()=>controller.abort();
  },[key,page,status]);
  function onDecision(data) {
    setNotice(data.status+" · "+(data.mail.customer?"Customer email sent.":"Customer email failed. Please follow up directly.")+
      (data.mail.admin?"":" Admin email failed."));
    setReload(n=>n+1);
  }
  return <main className="bg-cream min-h-screen py-12 px-4">
    <div className="max-w-4xl mx-auto space-y-6">
      <Link to="/admin" className="underline">← Dashboard</Link>
      <h1 className="text-4xl font-heading">Return Management</h1>
      <div className="flex flex-wrap gap-3">
        {["Pending","Approved","Rejected",""].map(value=><button key={value} aria-pressed={status===value}
          className="rounded-full px-4 py-2 border border-stone-300 aria-pressed:bg-primary aria-pressed:text-white"
          onClick={()=>{setStatus(value);setPage(1);setNotice("");}}>{value||"All"}</button>)}
        <button className="underline" onClick={()=>setReload(n=>n+1)}>Refresh</button>
      </div>
      {notice && <p className="bg-white rounded-xl p-4" role="status">{notice}</p>}
      {result?.key!==key ? <p>Checking requests…</p> : result.error ? <p role="alert">Could not load returns. Please refresh.</p> : <>
        {!result.total && <p>No requests in this list.</p>}
        {result.requests.map(request=><Review key={request._id} request={request} onDecision={onDecision}/>)}
        {result.total>10 && <div className="flex justify-between">
          <button disabled={page===1} onClick={()=>setPage(page-1)}>Previous</button>
          <span>{page} / {Math.ceil(result.total/10)}</span>
          <button disabled={page*10>=result.total} onClick={()=>setPage(page+1)}>Next</button>
        </div>}
      </>}
    </div>
  </main>;
}
