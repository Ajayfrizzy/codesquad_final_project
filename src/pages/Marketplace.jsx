import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import CommodityCard from "../components/CommodityCard";
import api, { messageFrom } from "../lib/api";

export default function Marketplace({user}) {
  const navigate=useNavigate();
  const [batches,setBatches]=useState([]);
  const [selected,setSelected]=useState(null);
  const [quantity,setQuantity]=useState("");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [loading,setLoading]=useState(true);
  async function refresh(){
    const {data}=await api.get("/receipts/available");
    setBatches(data.batches);
  }
  useEffect(()=>{let live=true;api.get("/receipts/available").then(({data})=>{if(live)setBatches(data.batches);}).catch(err=>{if(live)setError(messageFrom(err));}).finally(()=>{if(live)setLoading(false);});return()=>{live=false;};},[]);
  const q=Number(quantity);
  const valid=selected!==null&&quantity.trim()!==""&&Number.isFinite(q)&&q>0&&Math.abs(Math.round(q*100) - q*100) < 1e-7&&q<=selected.availableTons;
  const total=valid?Number((q*selected.pricePerTon).toFixed(2)):0;
  function open(batch){setSelected(batch);setQuantity("");setError("");setNotice("");}
  async function purchase(){
    if(!valid||busy)return;
    if(!user){navigate("/login");return;}
    if(user.role!=="BUYER"){setError("Sign in as a buyer to purchase grain.");return;}
    setBusy(true);setError("");
    try{
      const {data}=await api.post("/sales/purchase",{receiptId:selected.id,quantityTons:q});
      setNotice(`Purchase #${data.sale.id} completed. ₦${data.sale.totalPrice.toLocaleString("en-NG")} recorded.`);
      setSelected(null);setQuantity("");
      await refresh();
    }catch(err){setError(messageFrom(err));try{await refresh();}catch{/* retain error */}}
    finally{setBusy(false);}
  }
  return <div className="space-y-7">
    <div className="rounded-3xl bg-emerald-950 px-6 py-10 text-white sm:px-10"><p className="text-xs font-bold uppercase tracking-widest text-lime-300">Verified commodity exchange</p><h1 className="mt-3 max-w-xl text-3xl font-extrabold sm:text-4xl">Certified grain. Clear prices. Confident purchasing.</h1><p className="mt-3 max-w-xl text-emerald-100">Explore quality-tested warehouse receipts and source grain directly from available inventory.</p></div>
    <div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-2xl font-extrabold">Available grain batches</h2><p className="muted mt-1 text-sm">Only listed stock with remaining inventory is shown.</p></div><span className="rounded-full bg-emerald-100 px-4 py-2 text-sm font-bold text-emerald-900">{batches.length} batches listed</span></div>
    {notice&&<p role="status" className="rounded-xl bg-emerald-50 p-4 text-emerald-900">{notice} <Link className="ml-2 font-semibold underline" to="/sales/history">View history</Link></p>}
    {error&&!selected&&<p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}
    {loading?<p>Loading warehouse inventory…</p>:batches.length===0?<div className="panel text-center"><p className="text-xl font-bold">No grain batches listed yet</p><p className="muted mt-2">Warehouse staff can issue receipts and list certified stock for sale.</p></div>:<div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{batches.map(batch=><CommodityCard key={batch.id} batch={batch} onBuy={open}/>)}</div>}
    {selected&&<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 no-print" onMouseDown={e=>{if(e.target===e.currentTarget&&!busy)setSelected(null);}}><div role="dialog" aria-modal="true" aria-labelledby="purchase-title" className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl sm:p-8"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-emerald-700">Purchase details</p><h2 id="purchase-title" className="mt-1 text-2xl font-extrabold">{selected.commodity}</h2></div><button type="button" aria-label="Close purchase dialog" className="secondary !px-3 !py-2" onClick={()=>setSelected(null)} disabled={busy}>✕</button></div><div className="mt-5 grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4"><div><p className="muted text-sm">Available</p><p className="font-bold">{selected.availableTons} tons</p></div><div><p className="muted text-sm">Price per ton</p><p className="font-bold">₦{selected.pricePerTon.toLocaleString("en-NG")}</p></div></div><div className="mt-5"><label htmlFor="buy-quantity" className="label">Quantity (metric tons)</label><input autoFocus id="buy-quantity" type="number" min="0.01" step="0.01" className="field" value={quantity} onChange={e=>{setQuantity(e.target.value);setError("");}} placeholder="e.g. 2.50"/>{quantity!==""&&!valid&&<p className="mt-2 text-sm text-red-700">Enter a positive quantity (max. two decimal places) within available stock.</p>}</div><div className="mt-5 rounded-xl bg-emerald-50 p-5"><p className="text-sm text-emerald-800">Order total</p><p className="mt-1 text-3xl font-extrabold text-emerald-950">₦{total.toLocaleString("en-NG",{minimumFractionDigits:2,maximumFractionDigits:2})}</p></div>{error&&<p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}<div className="mt-6 flex flex-wrap gap-3"><button className="primary flex-1" disabled={!valid||busy} onClick={purchase}>{busy?"Processing…":"Execute purchase"}</button><button type="button" className="secondary" onClick={()=>setSelected(null)} disabled={busy}>Cancel</button></div><p className="muted mt-4 text-xs">Purchases are recorded by the server and inventory is checked again before deduction.</p></div></div>}
  </div>;
}
