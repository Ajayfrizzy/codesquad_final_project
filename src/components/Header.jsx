import { NavLink, Link, useNavigate } from "react-router";
export default function Header({ user, onLogout }) {
  const navigate = useNavigate();
  const linkClass = ({ isActive }) => `rounded-lg px-3 py-2 text-sm font-semibold transition ${isActive ? "bg-white/15 text-white" : "text-emerald-50 hover:bg-white/10"}`;
  return (
    <header className="bg-emerald-950 text-white shadow-sm print:hidden">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div>
          <Link to="/marketplace" className="inline-flex items-center gap-3 text-2xl font-black tracking-tight"><span className="grid h-10 w-10 place-items-center rounded-xl bg-lime-400 text-emerald-950">A</span>AgroVault</Link>
          <p className="mt-1 text-xs font-medium tracking-wide text-emerald-200">GRAIN WAREHOUSE & EXCHANGE</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <nav className="flex flex-wrap items-center gap-1" aria-label="Main navigation">
            <NavLink to="/marketplace" className={linkClass}>Marketplace</NavLink>
            {user?.role === "WAREHOUSE" && <NavLink to="/warehouse/intake" className={linkClass}>Warehouse Intake</NavLink>}
            {user?.role === "BUYER" && <NavLink to="/sales/history" className={linkClass}>My Purchases</NavLink>}
          </nav>
          {user ? <div className="flex items-center gap-2 border-l border-white/20 pl-3"><span className="max-w-32 truncate text-xs text-emerald-100">{user.name}</span><button className="rounded-lg border border-emerald-400/40 px-3 py-2 text-xs font-semibold hover:bg-emerald-800" onClick={async()=>{await onLogout();navigate("/marketplace");}}>Sign out</button></div>
          : <Link to="/login" className="rounded-lg bg-lime-400 px-4 py-2 text-sm font-bold text-emerald-950 hover:bg-lime-300">Sign in</Link>}
        </div>
      </div>
    </header>
  );
}
