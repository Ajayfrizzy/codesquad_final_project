import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import api, { messageFrom } from "../lib/api";
import ReceiptCard from "../components/ReceiptCard";
export default function WarehouseReceipt({ user }) {
  const {id}=useParams();
  const [receipt,setReceipt]=useState(null);
  const [price,setPrice]=useState("");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  useEffect(()=>{let active=true;api.get("/receipts/"+encodeURIComponent(id)).then(({data})=>{if(active)setReceipt(data.receipt);}).catch(err=>{if(active)setError(messageFrom(err));});return()=>{active=false;};},[id]);
  async function listForSale(e) {
    e.preventDefault();setError("");setBusy(true);
    try { const {data}=await api.patch("/receipts/"+receipt.id+"/list",{pricePerTon:Number(price)});setReceipt(data.receipt); }
    catch(err){setError(messageFrom(err));}finally{setBusy(false);}
  }
  return <div className="mx-auto max-w-4xl space-y-5">
    <div className="no-print flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-emerald-700">Warehouse record</p><h1 className="mt-1 text-2xl font-extrabold">Receipt details</h1></div><Link className="secondary" to="/marketplace">View marketplace</Link></div>
    {error&&<p className="rounded-xl bg-red-50 p-4 text-red-700" role="alert">{error}</p>}
    {!receipt&&!error&&<p>Loading receipt…</p>}
    {receipt&&<><ReceiptCard receipt={receipt}/><div className="no-print flex flex-wrap gap-3"><button className="primary" onClick={()=>window.print()}>Print receipt / Save PDF</button></div>
    {user?.role==="WAREHOUSE"&&receipt.status==="UNLISTED"&&<form onSubmit={listForSale} className="panel no-print"><h2 className="text-lg font-bold">List certified stock for sale</h2><p className="muted mt-1 text-sm">Set the price per metric ton to publish this receipt in the marketplace.</p><div className="mt-4 flex flex-col gap-3 sm:flex-row"><div className="flex-1"><label className="label" htmlFor="price">Price per ton (₦)</label><input id="price" className="field" type="number" step="0.01" min="0.01" required value={price} onChange={e=>setPrice(e.target.value)} placeholder="250000"/></div><button className="primary sm:self-end" disabled={busy}>{busy?"Publishing…":"List for sale"}</button></div></form>}
    </>}
  </div>;
}
