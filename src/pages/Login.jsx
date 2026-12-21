import { useState } from "react";
import { Navigate, useNavigate } from "react-router";
import api, { messageFrom } from "../lib/api";

export default function Login({ onLogin, user }) {
  const navigate = useNavigate();
  const [register, setRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={user.role === "WAREHOUSE" ? "/warehouse/intake" : "/marketplace"} replace />;

  async function submit(e) {
    e.preventDefault();
    if (busy) return;

    setError("");
    setBusy(true);
    try {
      if (register) await api.post("/auth/register", { name, email, password });
      const { data } = await api.post("/auth/login", { email, password });
      onLogin(data.token, data.user);
      navigate(data.user.role === "WAREHOUSE" ? "/warehouse/intake" : "/marketplace");
    } catch (err) {
      setError(messageFrom(err));
    } finally {
      setBusy(false);
    }
  }

  function switchMode() {
    setRegister(!register);
    setError("");
    setShowPassword(false);
  }

  return (
    <div className="mx-auto max-w-md py-8">
      <div className="panel">
        <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">AgroVault access</span>
        <h1 className="mt-2 text-3xl font-extrabold">{register ? "Create buyer account" : "Welcome back"}</h1>
        <p className="muted mt-2 text-sm">{register ? "Register to purchase verified warehouse stock." : "Sign in to manage warehouse intake or purchase grain."}</p>
        <form onSubmit={submit} className="mt-7 space-y-4">
          {register && (
            <div>
              <label className="label" htmlFor="name">Full name</label>
              <input id="name" className="field" required maxLength={120} autoComplete="name" disabled={busy} value={name} onChange={e => setName(e.target.value)} />
            </div>
          )}
          <div>
            <label className="label" htmlFor="email">Email address</label>
            <input id="email" type="email" className="field" required autoComplete="email" disabled={busy} value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                className="field pr-14"
                minLength={8}
                required
                autoComplete={register ? "new-password" : "current-password"}
                disabled={busy}
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-controls="password"
                onClick={() => setShowPassword(!showPassword)}
                disabled={busy}
                className="absolute inset-y-0 right-1 grid w-11 place-items-center rounded-lg text-slate-500 hover:text-emerald-800 focus-visible:outline-2 focus-visible:outline-emerald-600 disabled:opacity-50"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                  {showPassword ? (
                    <>
                      <path d="M3 3l18 18M10.6 10.7a2 2 0 0 0 2.7 2.7M9.9 5.2A11 11 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3 3.7M6.3 6.3C3.5 8.4 2 12 2 12s4 7 10 7a10 10 0 0 0 4.7-1.2" />
                    </>
                  ) : (
                    <>
                      <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                    </>
                  )}
                </svg>
              </button>
            </div>
          </div>
          {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <button type="submit" className="primary w-full gap-2" disabled={busy} aria-busy={busy}>
            {busy && <span aria-hidden="true" className="h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-white/40 border-t-white motion-reduce:animate-none" />}
            <span>{busy ? (register ? "Creating account…" : "Signing in…") : (register ? "Create account" : "Sign in")}</span>
          </button>
          <span role="status" className="sr-only">{busy ? (register ? "Creating account…" : "Signing in…") : ""}</span>
        </form>
        <button type="button" className="mt-5 text-sm font-semibold text-emerald-800 underline disabled:opacity-50" disabled={busy} onClick={switchMode}>
          {register ? "Already registered? Sign in" : "New corporate buyer? Create an account"}
        </button>
        <p className="mt-5 text-xs text-slate-500">Warehouse accounts are provisioned by the local administrator; buyer registration cannot grant warehouse permissions.</p>
      </div>
    </div>
  );
}
