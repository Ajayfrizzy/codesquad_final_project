import { Link } from "react-router";
export default function CommodityCard({batch,onBuy}) {
  return <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
    <div className="flex h-28 items-center justify-between bg-gradient-to-r from-emerald-900 to-emerald-700 p-6 text-white"><span className="text-4xl" aria-hidden="true">🌾</span><span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">Batch #{batch.id}</span></div>
    <div className="flex flex-1 flex-col p-6"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-bold">{batch.commodity}</h2><span className={`rounded-full px-3 py-1 text-xs font-bold ${batch.grade==="GRADE A"?"bg-emerald-100 text-emerald-800":"bg-amber-100 text-amber-800"}`}>{batch.grade}</span></div>
    <div className="mt-5 grid grid-cols-2 gap-3 text-sm"><div><p className="muted">Moisture</p><p className="font-bold">{batch.moisturePercent}%</p></div><div><p className="muted">Available</p><p className="font-bold">{batch.availableTons} tons</p></div></div>
    <div className="mt-6 border-t border-slate-100 pt-4"><p className="muted text-xs">Price per metric ton</p><p className="mt-1 text-2xl font-extrabold text-emerald-900">₦{batch.pricePerTon.toLocaleString("en-NG")}</p></div>
    <div className="mt-auto flex flex-col gap-2 pt-5"><button className="primary w-full" onClick={()=>onBuy(batch)}>Buy grain</button><Link to={`/receipts/${batch.id}`} className="text-center text-sm font-semibold text-emerald-800 underline">View certification</Link></div></div>
  </article>;
}
