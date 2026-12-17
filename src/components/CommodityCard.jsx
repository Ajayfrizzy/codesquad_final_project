function CommodityCard({ batch, onBuy }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
      <h2 className="text-sm font-semibold bg-gray-500 py-3 text-center rounded-md text-white mb-4">
        Batch {batch.id}
      </h2>
      <h3 className="text-xl font-semibold">{batch.commodity}</h3>

      <p className="mt-3 text-sm">Grade: {batch.grade}</p>

      <p className="mt-2 text-sm">Moisture: {batch.moisture}%</p>

      <p className="mt-2 text-sm">Available: {batch.availableTons} tons</p>

      <p className="mt-3 text-lg font-bold text-green-800">
        ₦{batch.pricePerTon.toLocaleString("en-NG")} / ton
      </p>

      <button
        type="button"
        onClick={() => onBuy(batch)}
        className="mt-5 w-full rounded-lg bg-green-800 px-4 py-3 font-semibold text-white hover:bg-green-900 cursor-pointer"
      >
        Buy Grain
      </button>
    </div>
  );
}

export default CommodityCard;
