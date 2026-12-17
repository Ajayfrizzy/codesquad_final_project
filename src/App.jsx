import { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router";
import Header from "./components/Header";
import Footer from "./components/Footer";
import WarehouseIntake from "./pages/WarehouseIntake";
import WarehouseReceipt from "./pages/WarehouseReceipt";
import MarketPlace from "./pages/Marketplace";
import Login from "./pages/Login";
import History from "./pages/History";
import api from "./lib/api";

function App() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem("agrovault_user") || "null"); }
    catch { return null; }
  });
  const [checking, setChecking] = useState(Boolean(sessionStorage.getItem("agrovault_token")));
  useEffect(() => {
    if (!checking) return;
    let live = true;
    api.get("/auth/me").then(({ data }) => {
      if (live) { setUser(data.user); sessionStorage.setItem("agrovault_user", JSON.stringify(data.user)); }
    }).catch(() => {
      if (live) { setUser(null); sessionStorage.removeItem("agrovault_token"); sessionStorage.removeItem("agrovault_user"); }
    }).finally(() => { if (live) setChecking(false); });
    return () => { live = false; };
  }, []);
  function login(token, account) {
    sessionStorage.setItem("agrovault_token", token);
    sessionStorage.setItem("agrovault_user", JSON.stringify(account));
    setUser(account);
  }
  async function logout() {
    try { await api.post("/auth/logout"); } catch { /* clear local session even when API fails */ }
    sessionStorage.removeItem("agrovault_token");
    sessionStorage.removeItem("agrovault_user");
    setUser(null);
  }
  if (checking) return <div className="grid min-h-screen place-items-center text-emerald-900">Loading AgroVault…</div>;
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Header user={user} onLogout={logout} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <Routes>
          <Route path="/" element={<Navigate to="/marketplace" replace />} />
          <Route path="/login" element={<Login onLogin={login} user={user} />} />
          <Route path="/warehouse/intake" element={user?.role === "WAREHOUSE" ? <WarehouseIntake /> : <Navigate to="/login" replace />} />
          <Route path="/receipts/:id" element={<WarehouseReceipt user={user} />} />
          <Route path="/marketplace" element={<MarketPlace user={user} />} />
          <Route path="/sales/history" element={user?.role === "BUYER" ? <History /> : <Navigate to="/login" replace />} />
          <Route path="*" element={<div className="panel"><h1 className="text-2xl font-bold">Page not found</h1><p className="muted mt-2">The page you're looking for does not exist.</p></div>} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
export default App;
