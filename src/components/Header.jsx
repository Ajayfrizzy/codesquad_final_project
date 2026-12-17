import { Link } from "react-router";

function Header() {
  return (
    <header className="bg-green-800 p-6 text-white print:hidden">
      <Link to="/">
      <h1 className="text-3xl font-bold">AgroVault</h1>
      </Link>
      <p className="mt-2 text-sm">Grain Warehouse & Exchange Platform</p>

      <nav className="mt-5 flex flex-wrap gap-4">
        <Link to="/warehouse/intake">Warehouse Intake</Link>

        <Link to="/marketplace">Marketplace</Link>

        <Link to="/receipts/789">View Receipt</Link>
      </nav>
    </header>
  );
}

export default Header;
