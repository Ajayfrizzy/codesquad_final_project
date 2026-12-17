import { Routes, Route } from "react-router";

import Header from "./components/Header";
import Footer from "./components/Footer";

import WarehouseIntake from "./pages/WarehouseIntake";
import WarehouseReceipt from "./pages/WarehouseReceipt";
import MarketPlace from "./pages/Marketplace";

function App() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      <Header />

      <main className="mx-auto w-full max-w-5xl flex-1 p-6">
        <Routes>
          <Route path="/" element={<WarehouseIntake />} />
          <Route path="/warehouse/intake" element={<WarehouseIntake />} />
          <Route path="/receipts/:id" element={<WarehouseReceipt />} />
          <Route path="/marketplace" element={<MarketPlace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
