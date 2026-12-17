import { useParams } from "react-router";
import ReceiptCard from "../components/ReceiptCard";

function WarehouseReceipt() {
  const { id } = useParams();

  const receipt = {
    receiptCode: "WHR-KN-2026-904",
    farmerName: "Kaduna Farmers Cooperative",
    commodity: "Yellow Maize",
    grossWeight: 4500,
    tareWeight: 45,
    netWeightTons: 0.1,
    moisturePercent: 12.5,
    grade: "GRADE A",
    storageBin: "BIN-A12",
  };

  function handlePrint() {
    window.print();
  }

  return (
    <div>
      <p className="mb-4 text-gray-600">Requested Receipt ID: {id}</p>
      <ReceiptCard receipt={receipt} />
      <button
        type="button"
        onClick={handlePrint}
        className="mt-5 rounded-lg bg-green-800 px-6 py-3 font-semibold text-white hover:bg-green-900 print:hidden cursor-pointer"
      >
        Print Receipt
      </button>
    </div>
  );
}

export default WarehouseReceipt;
