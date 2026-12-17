import { useState } from "react";

import CommodityCard from "../components/CommodityCard";

const initialGrainBatches = [
  {
    id: 1,
    commodity: "Yellow Maize",
    grade: "GRADE A",
    moisture: 12.5,
    availableTons: 4.5,
    pricePerTon: 250000,
  },
  {
    id: 2,
    commodity: "Soybeans",
    grade: "GRADE B",
    moisture: 14.2,
    availableTons: 8,
    pricePerTon: 420000,
  },
  {
    id: 3,
    commodity: "Paddy Rice",
    grade: "GRADE A",
    moisture: 12.8,
    availableTons: 12,
    pricePerTon: 350000,
  },
  {
    id: 4,
    commodity: "White Maize",
    grade: "GRADE A",
    moisture: 11.8,
    availableTons: 6.5,
    pricePerTon: 275000,
  },
];

function MarketPlace() {
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [purchaseQuantity, setPurchaseQuantity] = useState("");
  const [grainBatches, setGrainBatches] = useState(initialGrainBatches);

  const quantity = Number(purchaseQuantity);

  const isValidQuantity =
    purchaseQuantity.trim() !== "" &&
    Number.isFinite(quantity) &&
    quantity > 0 &&
    selectedBatch !== null &&
    quantity <= selectedBatch.availableTons;

  const totalPrice = isValidQuantity ? quantity * selectedBatch.pricePerTon : 0;

  function handleBuy(batch) {
    setSelectedBatch(batch);
    setPurchaseQuantity("");
  }


function handlePurchase() {
  if (!isValidQuantity || selectedBatch === null) {
    return;
  }

  setGrainBatches((previousBatches) => {
    return previousBatches.map((batch) => {
      if (batch.id === selectedBatch.id) {
        return {
          ...batch,
          availableTons: batch.availableTons - quantity,
        };
      }

      return batch;
    });
  });

  setSelectedBatch(null);
  setPurchaseQuantity("");
}


  return (
    <div>
      <h2 className="text-2xl font-bold">Commodity Marketplace</h2>
      <p className="mt-2 text-gray-600">
        Browse available certified grain batches.
      </p>
      <p className="mt-3 font-medium text-green-800">
        Total Available Batches: {grainBatches.length}
      </p>
      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {grainBatches.map((batch) => {
          return (
            <CommodityCard key={batch.id} batch={batch} onBuy={handleBuy} />
          );
        })}
      </div>

      {selectedBatch !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="purchase-title"
            className="w-full max-w-md rounded-lg bg-white p-6 shadow-lg"
          >
            <h3 id="purchase-title" className="text-xl font-bold">
              Purchase Grain
            </h3>

            <p className="mt-4">Commodity: {selectedBatch.commodity}</p>

            <p className="mt-2">
              Available: {selectedBatch.availableTons} tons
            </p>

            <p className="mt-2">
              Price per ton: ₦
              {selectedBatch.pricePerTon.toLocaleString("en-NG")}
            </p>

            <div className="mt-5">
              <label htmlFor="purchaseQuantity" className="block font-medium">
                Quantity to Purchase (tons)
              </label>

              <input
                id="purchaseQuantity"
                type="number"
                min="0"
                step="0.01"
                value={purchaseQuantity}
                onChange={(event) => setPurchaseQuantity(event.target.value)}
                placeholder="Enter quantity in tons"
                className="mt-2 w-full rounded-md border border-gray-300 p-3"
              />
            </div>

            {purchaseQuantity !== "" && !isValidQuantity && (
              <p className="mt-2 text-sm text-red-600">
                Enter a quantity greater than zero and not exceeding available
                stock.
              </p>
            )}

            <div className="mt-5 rounded-lg bg-green-50 p-4">
              <p className="text-gray-600">Total Price</p>

              <p className="text-2xl font-bold text-green-800">
                ₦{totalPrice.toLocaleString("en-NG")}
              </p>
            </div>

            <div className="flex flex-col md:flex-row gap-5 mt-5">
              <button
                type="button"
                onClick={handlePurchase}
                disabled={!isValidQuantity}
                className="rounded-lg bg-green-800 px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                Execute Purchase
              </button>

              <button
                type="button"
                onClick={() => setSelectedBatch(null)}
                className="rounded-lg bg-gray-600 px-5 py-3 text-white font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MarketPlace;
