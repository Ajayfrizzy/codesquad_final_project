import { useState } from "react";
import { Navigate, useNavigate } from "react-router";
import api, { messageFrom } from "../lib/api";
export default function Login({ onLogin, user }) {
  const navigate = useNavigate();
  const [register, setRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to={user.role === "WAREHOUSE" ? "/warehouse/intake" : "/marketplace"} replace />;
  async function submit(e) {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      if (register) await api.post("/auth/register", { name, email, password });
      const { data } = await api.post("/auth/login", { email, password });
      onLogin(data.token, data.user);
      navigate(data.user.role === "WAREHOUSE" ? "/warehouse/intake" : "/marketplace");
    } catch (err) { setError(messageFrom(err)); }
    finally { setBusy(false); }
  }
  return <div className="mx-auto max-w-md py-8">
    <div className="panel">
      <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">AgroVault access</span>
      <h1 className="mt-2 text-3xl font-extrabold">{register ? "Create buyer account" : "Welcome back"}</h1>
      <p className="muted mt-2 text-sm">{register ? "Register to purchase verified warehouse stock." : "Sign in to manage warehouse intake or purchase grain."}</p>
      <form onSubmit={submit} className="mt-7 space-y-4">
        {register && <div><label className="label" htmlFor="name">Full name</label><input id="name" className="field" required maxLength={120} value={name} onChange={e=>setName(e.target.value)}/></div>}
        <div><label className="label" htmlFor="email">Email address</label><input id="email" type="email" className="field" required value={email} onChange={e=>setEmail(e.target.value)}/></div>
        <div><label className="label" htmlFor="password">Password</label><input id="password" type="password" className="field" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)}/></div>
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <button className="primary w-full" disabled={busy}>{busy ? "Please wait…" : register ? "Create account" : "Sign in"}</button>
      </form>
      <button type="button" className="mt-5 text-sm font-semibold text-emerald-800 underline" onClick={()=>{setRegister(!register);setError("");}}>{register ? "Already registered? Sign in" : "New corporate buyer? Create an account"}</button>
      <p className="mt-5 text-xs text-slate-500">Warehouse accounts are provisioned by the local administrator; buyer registration cannot grant warehouse permissions.</p>
    </div>
  </div>;
}
