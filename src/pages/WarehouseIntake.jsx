import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import api, { messageFrom } from "../lib/api";

export default function WarehouseIntake() {
  const navigate = useNavigate();
  const [form, setForm] = useState({farmerName:"",commodity:"",grossWeight:"",tareWeight:"",moisturePercent:"",foreignMatterPercent:"",storageBin:""});
  const [metrics, setMetrics] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(()=>{let live=true; api.get("/warehouse").then(({data})=>{if(live)setMetrics(data);}).catch(()=>{});return()=>{live=false;};},[]);
  function change(key, value){setForm(prev=>({...prev,[key]:value}));setError("");}
  const gross=Number(form.grossWeight),tare=Number(form.tareWeight);
  const validWeight=form.grossWeight!==""&&form.tareWeight!==""&&Number.isFinite(gross)&&Number.isFinite(tare)&&gross>tare&&tare>=0;
  const net=validWeight?gross-tare:0;
  const moisture=Number(form.moisturePercent);
  const moistureValid=form.moisturePercent!==""&&Number.isFinite(moisture)&&moisture>=0&&moisture<=100;
  const grade=!moistureValid?"":moisture<=13?"GRADE A":moisture<=15?"GRADE B":"REJECTED";
  async function submit(e){
    e.preventDefault();setError("");
    if(!form.farmerName.trim()||!form.commodity||!form.storageBin.trim()||!validWeight||!moistureValid||grade==="REJECTED"||form.foreignMatterPercent===""||!Number.isFinite(Number(form.foreignMatterPercent))||Number(form.foreignMatterPercent)<0||Number(form.foreignMatterPercent)>100){
      setError("Complete all fields with valid values. Rejected grain cannot receive a certified receipt.");return;
    }
    setBusy(true);
    try{
      const payload={farmerName:form.farmerName,commodity:form.commodity,storageBin:form.storageBin,grossWeight:gross,tareWeight:tare,moisturePercent:moisture,foreignMatterPercent:Number(form.foreignMatterPercent)};
      const {data}=await api.post("/receipts/intake",payload);
      navigate("/receipts/"+data.receipt.id);
    }catch(err){setError(messageFrom(err));}finally{setBusy(false);}
  }
  const fields=[["farmerName","Farmer cooperative","text","e.g. Kaduna Farmers Cooperative"],["storageBin","Storage bin","text","e.g. BIN-A12"],["grossWeight","Gross weight (kg)","number","e.g. 5000"],["tareWeight","Tare weight (kg)","number","e.g. 500"],["moisturePercent","Moisture (%)","number","e.g. 12.5"],["foreignMatterPercent","Foreign matter (%)","number","e.g. 1.2"]];
  function field(key){const f=fields.find(x=>x[0]===key);return <div key={key}><label className="label" htmlFor={key}>{f[1]}</label><input className="field" id={key} type={f[2]} placeholder={f[3]} value={form[key]} step={f[2]==="number"?"0.01":undefined} min={f[2]==="number"?"0":undefined} required onChange={e=>change(key,e.target.value)}/></div>;}
  return <div className="space-y-7">
    <div><p className="text-xs font-bold uppercase tracking-widest text-emerald-700">Warehouse operations</p><h1 className="mt-2 text-3xl font-extrabold">Grain intake station</h1><p className="muted mt-2">Register a verified deposit, assess its quality and issue a warehouse receipt.</p></div>
    <div className="grid gap-4 sm:grid-cols-3">
      {[["Facility capacity",metrics?.totalCapacityTons ?? 5000,"tons"],["Stored inventory",metrics?.utilizedCapacityTons ?? "—","tons"],["Available space",metrics?Math.max(0,metrics.totalCapacityTons-metrics.utilizedCapacityTons):"—","tons"]].map(([label,value,unit])=><div className="panel" key={label}><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-3xl font-extrabold text-emerald-900">{typeof value==="number"?value.toLocaleString("en-NG"):value}<span className="ml-2 text-sm font-medium text-slate-500">{unit}</span></p></div>)}
    </div>
    <form onSubmit={submit} className="panel space-y-7">
      <section><h2 className="text-xl font-bold">Depositor & batch details</h2><p className="muted mt-1 text-sm">Record the cooperative and where the grain is stored.</p><div className="mt-5 grid gap-5 md:grid-cols-2">{field("farmerName")}<div><label className="label" htmlFor="commodity">Commodity</label><select className="field" id="commodity" required value={form.commodity} onChange={e=>change("commodity",e.target.value)}><option value="">Select a commodity</option>{["Yellow Maize","Soybeans","Paddy Rice"].map(v=><option key={v}>{v}</option>)}</select></div>{field("storageBin")}</div></section>
      <section className="border-t border-slate-200 pt-6"><h2 className="text-xl font-bold">Weight certification</h2><div className="mt-5 grid gap-5 md:grid-cols-2">{field("grossWeight")}{field("tareWeight")}</div><div className={`mt-5 rounded-xl p-5 ${validWeight?"bg-emerald-50":"bg-slate-100"}`}><p className="text-sm text-slate-600">Certified net weight</p><p className="mt-1 text-3xl font-extrabold text-emerald-900">{validWeight?(net/1000).toLocaleString("en-NG",{maximumFractionDigits:5}):"—"} <span className="text-base font-medium">metric tons</span></p>{form.grossWeight!==""&&form.tareWeight!==""&&!validWeight&&<p className="mt-2 text-sm text-red-700">Gross must exceed tare; neither can be negative.</p>}</div></section>
      <section className="border-t border-slate-200 pt-6"><h2 className="text-xl font-bold">Quality inspection</h2><div className="mt-5 grid gap-5 md:grid-cols-2">{field("moisturePercent")}{field("foreignMatterPercent")}</div><div className="mt-5 flex flex-wrap items-center gap-3"><span className="text-sm font-semibold">Quality decision</span><span className={`rounded-full px-4 py-2 text-xs font-extrabold ${grade==="GRADE A"?"bg-emerald-100 text-emerald-800":grade==="GRADE B"?"bg-amber-100 text-amber-800":grade==="REJECTED"?"bg-red-100 text-red-800":"bg-slate-100 text-slate-600"}`}>{grade||"AWAITING INSPECTION"}</span></div></section>
      {error&&<p className="rounded-xl bg-red-50 p-4 text-sm text-red-700" role="alert">{error}</p>}
      <div className="flex flex-wrap gap-3"><button className="primary" disabled={busy||grade==="REJECTED"}>{busy?"Issuing receipt…":"Issue electronic receipt"}</button><button type="button" className="secondary" onClick={()=>{setForm({farmerName:"",commodity:"",grossWeight:"",tareWeight:"",moisturePercent:"",foreignMatterPercent:"",storageBin:""});setError("");}}>Clear form</button></div>
    </form>
  </div>;
}
