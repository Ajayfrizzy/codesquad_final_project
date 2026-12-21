import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router";

export default function Header({ user, onLogout }) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const linkClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-semibold transition ${isActive ? "bg-white/15 text-white" : "text-emerald-50 hover:bg-white/10"}`;

  function closeMenu() {
    setMenuOpen(false);
  }

  async function handleLogout() {
    closeMenu();
    await onLogout();
    navigate("/marketplace");
  }

  return (
    <header className="bg-emerald-950 text-white shadow-sm print:hidden">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8 lg:py-5">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <Link to="/marketplace" onClick={closeMenu} className="inline-flex items-center gap-2 text-xl font-black tracking-tight lg:gap-3 lg:text-2xl">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-lime-400 text-emerald-950 lg:h-10 lg:w-10">A</span>
              AgroVault
            </Link>
            <p className="mt-1 text-[10px] font-medium tracking-wide text-emerald-200 lg:text-xs">GRAIN WAREHOUSE & EXCHANGE</p>
          </div>
          <button
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
            onClick={() => setMenuOpen(!menuOpen)}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-white/20 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-lime-400 lg:hidden"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-6 w-6">
              {menuOpen ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        <div id="main-navigation" className={`${menuOpen ? "flex" : "hidden"} flex-col gap-3 border-t border-white/15 pt-3 lg:flex lg:flex-row lg:flex-wrap lg:items-center lg:gap-2 lg:border-0 lg:pt-0`}>
          <nav className="flex flex-col gap-1 lg:flex-row lg:flex-wrap lg:items-center" aria-label="Main navigation">
            <NavLink to="/marketplace" className={linkClass} onClick={closeMenu}>Marketplace</NavLink>
            {user?.role === "WAREHOUSE" && <NavLink to="/warehouse/intake" className={linkClass} onClick={closeMenu}>Warehouse Intake</NavLink>}
            {user?.role === "BUYER" && <NavLink to="/sales/history" className={linkClass} onClick={closeMenu}>My Purchases</NavLink>}
          </nav>
          {user ? (
            <div className="flex items-center justify-between gap-3 border-t border-white/20 pt-3 lg:justify-start lg:border-t-0 lg:border-l lg:pt-0 lg:pl-3">
              <span className="min-w-0 truncate text-xs text-emerald-100 lg:max-w-32">{user.name}</span>
              <button type="button" className="shrink-0 rounded-lg border border-emerald-400/40 px-3 py-2 text-xs font-semibold hover:bg-emerald-800" onClick={handleLogout}>Sign out</button>
            </div>
          ) : (
            <Link to="/login" onClick={closeMenu} className="rounded-lg bg-lime-400 px-4 py-2 text-center text-sm font-bold text-emerald-950 hover:bg-lime-300">Sign in</Link>
          )}
        </div>
      </div>
    </header>
  );
}
