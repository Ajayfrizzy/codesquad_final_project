
function ReceiptCard({ receipt }) {
  return (
    <div className="rounded-lg bg-white p-6 shadow-sm">
      <h2 className="text-2xl font-bold text-green-800">
        Electronic Warehouse Receipt
      </h2>

      <p className="mt-2 text-gray-500">
        Receipt Code: {receipt.receiptCode}
      </p>

      <div className="mt-6 space-y-3">
        <p>
          <strong>Cooperative:</strong> {receipt.farmerName}
        </p>

        <p>
          <strong>Commodity:</strong> {receipt.commodity}
        </p>

        <p>
          <strong>Gross Weight:</strong> {receipt.grossWeight}kg
        </p>

        <p>
          <strong>Tare Weight:</strong> {receipt.tareWeight}kg
        </p>

        <p>
          <strong>Net Weight:</strong> {receipt.netWeightTons} tons
        </p>

        <p>
          <strong>Moisture:</strong> {receipt.moisturePercent}%
        </p>

        <p>
          <strong>Grade:</strong> {receipt.grade}
        </p>

        <p>
          <strong>Storage Bin:</strong> {receipt.storageBin}
        </p>
      </div>
    </div>
  );
}

export default ReceiptCard;
