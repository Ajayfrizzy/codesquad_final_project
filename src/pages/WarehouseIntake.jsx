import { useState } from "react";

function WarehouseIntake() {
  const [farmerName, setFarmerName] = useState("");
  const [commodity, setCommodity] = useState("");
  const [grossWeight, setGrossWeight] = useState("");
  const [tareWeight, setTareWeight] = useState("");
  const [moisture, setMoisture] = useState("");
  const [foreignMatter, setForeignMatter] = useState("");

  const gross = Number(grossWeight);
  const tare = Number(tareWeight);

  const hasEmptyWeight = grossWeight === "" || tareWeight === "";

  const isValidWeight =
    !hasEmptyWeight &&
    Number.isFinite(gross) &&
    Number.isFinite(tare) &&
    gross > tare &&
    tare >= 0;

  const netWeight = isValidWeight ? gross - tare : 0;
  const netWeightTons = netWeight / 1000;

  function handleNameChange(event) {
    setFarmerName(event.target.value);
  }

  const moistureValue = Number(moisture);

  let grade = "";

  if (
    moisture !== "" &&
    Number.isFinite(moistureValue) &&
    moistureValue >= 0 &&
    moistureValue <= 100
  ) {
    if (moistureValue <= 13) {
      grade = "GRADE A";
    } else if (moistureValue <= 15) {
      grade = "GRADE B";
    } else {
      grade = "REJECTED";
    }
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (farmerName.trim() === "") {
      alert("Please enter the farmer cooperative name.");
      return;
    }

    if (commodity === "") {
      alert("Please select a commodity.");
      return;
    }

    if (grossWeight === "" || tareWeight === "") {
      alert("Please enter both weight values.");
      return;
    }

    if (!isValidWeight) {
      alert(
        "Gross weight must be greater than tare weight, and tare weight cannot be negative.",
      );
      return;
    }

    if (grade === "") {
      alert("Please enter a valid moisture percentage.");
      return;
    }

    if (grade === "REJECTED") {
      alert("This grain has been rejected due to high moisture content.");
      return;
    }

    if (
      foreignMatter.trim() === "" ||
      !Number.isFinite(Number(foreignMatter)) ||
      Number(foreignMatter) < 0 ||
      Number(foreignMatter) > 100
    ) {
      alert(
        "Please enter a valid foreign matter percentage between 0 and 100.",
      );
      return;
    }

    console.log("Intake form is valid!");

    const receiptData = {
      farmerName: farmerName,
      commodity: commodity,
      grossWeight: gross,
      tareWeight: tare,
      netWeight: netWeight,
      netWeightTons: netWeightTons,
      moisturePercent: Number(moisture),
      foreignMatterPercent: Number(foreignMatter),
      grade: grade,
    };

    console.log("Receipt Data:", receiptData);
  }

  return (
    <div>
      <h2 className="text-2xl font-bold">Warehouse Intake Station</h2>

      <form
        onSubmit={handleSubmit}
        className="mt-6 rounded-lg bg-white p-6 shadow-sm"
      >
        <label htmlFor="farmerName" className="block font-medium">
          Farmer Cooperative Name
        </label>

        <input
          id="farmerName"
          type="text"
          value={farmerName}
          onChange={handleNameChange}
          placeholder="Enter cooperative name"
          className="mt-2 w-full rounded-md border border-gray-300 p-3"
        />

        <p className="mt-4 text-gray-600">Cooperative: {farmerName}</p>

        <div className="mt-5">
          <label htmlFor="commodity" className="block font-medium">
            Commodity Type
          </label>

          <select
            id="commodity"
            value={commodity}
            onChange={(event) => setCommodity(event.target.value)}
            className="mt-2 w-full rounded-md border border-gray-300 p-3"
          >
            <option value="">Select commodity</option>
            <option value="Yellow Maize">Yellow Maize</option>
            <option value="Soybeans">Soybeans</option>
            <option value="Paddy Rice">Paddy Rice</option>
          </select>

          <p className="mt-4 text-gray-600">Commodity: {commodity}</p>
        </div>

        <div className="mt-5">
          <label htmlFor="grossWeight" className="block font-medium">
            Gross Weight
          </label>

          <input
            id="grossWeight"
            type="number"
            value={grossWeight}
            onChange={(event) => setGrossWeight(event.target.value)}
            placeholder="Enter Gross Weight"
            className="mt-2 w-full rounded-md border border-gray-300 p-3"
          />

          <p className="mt-4 text-gray-600">Gross Weight: {grossWeight}</p>
        </div>

        <div className="mt-5">
          <label htmlFor="tareWeight" className="block font-medium">
            Tare Weight
          </label>

          <input
            id="tareWeight"
            type="number"
            value={tareWeight}
            onChange={(event) => setTareWeight(event.target.value)}
            placeholder="Enter Tare Weight"
            className="mt-2 w-full rounded-md border border-gray-300 p-3"
          />

          <p className="mt-4 text-gray-600">Tare Weight: {tareWeight}</p>
        </div>

        {isValidWeight ? (
          <div className="mt-5 rounded-lg bg-green-50 p-4">
            <p>Net Weight: {netWeight} kg</p>
            <p>Metric Tons: {netWeightTons} tons</p>
          </div>
        ) : (
          <div className="rounded-lg bg-red-50 p-4 text-red-700">
            <p>Please enter valid gross and tare weights.</p>
            <p>Gross weight must be greater than tare weight.</p>
          </div>
        )}

        <div className="mt-6 rounded-lg border border-gray-200 p-5">
          <h3 className="text-xl font-semibold">Quality Inspection</h3>
          <div className="mt-5">
            <label htmlFor="moisture" className="block font-medium">
              Moisture Content (%)
            </label>
            <input
              id="moisture"
              type="number"
              min="0"
              max="100"
              step="0.1"
              value={moisture}
              onChange={(event) => setMoisture(event.target.value)}
              placeholder="Enter a Moisture percentage"
              className="mt-2 w-full rounded-md border border-gray-300 p-3"
            />
          </div>
          <div className="mt-5">
            <label htmlFor="foreignMatter" className="block font-medium">
              Foreign Matter (%)
            </label>
            <input
              id="foreignMatter"
              type="number"
              min="0"
              max="100"
              step="0.1"
              value={foreignMatter}
              onChange={(event) => setForeignMatter(event.target.value)}
              placeholder="Enter a Foreign Matter percentage"
              className="mt-2 w-full rounded-md border border-gray-300 p-3"
            />
          </div>

          <div className="mt-5">
            {grade === "GRADE A" ? (
              <span className="rounded-full bg-green-100 px-4 py-2 font-semibold text-green-800">
                GRADE A
              </span>
            ) : grade === "GRADE B" ? (
              <span className="rounded-full bg-amber-100 px-4 py-2 font-semibold text-amber-800">
                GRADE B
              </span>
            ) : grade === "REJECTED" ? (
              <span className="rounded-full bg-red-100 px-4 py-2 font-semibold text-red-800">
                REJECTED
              </span>
            ) : (
              <p className="text-gray-500">
                Enter a valid moisture percentage to determine the grade.
              </p>
            )}
          </div>
          <button
            type="submit"
            className="mt-6 rounded-lg bg-green-800 px-6 py-3 font-semibold text-white hover:bg-green-900 cursor-pointer"
          >
            Issue Electronic Warehouse Receipt
          </button>
        </div>
      </form>
    </div>
  );
}

export default WarehouseIntake;
