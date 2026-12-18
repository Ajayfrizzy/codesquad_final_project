const toPublic = (row) => ({
  id: Number(row.id), receiptCode: row.receipt_code, farmerName: row.farmer_name,
  commodity: row.commodity_name, grossWeight: Number(row.gross_weight_kg),
  tareWeight: Number(row.tare_weight_kg), netWeightTons: Number(row.weight_tons),
  availableTons: Number(row.available_tons), moisturePercent: Number(row.moisture_percent),
  foreignMatterPercent: Number(row.foreign_matter_percent), grade: row.grade.replace("_", " "),
  storageBin: row.storage_bin, pricePerTon: row.price_per_ton === null ? null : Number(row.price_per_ton),
  status: row.status, createdAt: row.created_at
});
module.exports = { toPublic };
