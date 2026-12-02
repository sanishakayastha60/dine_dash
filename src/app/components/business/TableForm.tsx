"use client";

import { useState } from "react";
import { createTable } from "@/actions/TableAction";

export default function TableForm() {
  const [tableNumber, setTableNumber] = useState("");
  const [capacity, setCapacity] = useState("2");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setMessage("");

    try {
      const result = await createTable(tableNumber, Number(capacity));

      setMessage(result.message);
      setSuccess(result.success);

      if (result.success) {
        setTableNumber("");
        setCapacity("2");
      }
    } catch (error) {
      console.error(error);
      setMessage("Something went wrong. Please try again.");
      setSuccess(false);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border p-6">
      <h2 className="text-xl font-bold mb-5">Add Restaurant Table</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Table Number */}
        <div>
          <label className="block font-medium mb-2">Table Number</label>

          <input
            type="text"
            required
            maxLength={30}
            value={tableNumber}
            onChange={(e) => setTableNumber(e.target.value)}
            placeholder="Example: T1"
            className="w-full border rounded-lg p-3"
          />
        </div>

        {/* Capacity */}
        <div>
          <label className="block font-medium mb-2">Seating Capacity</label>

          <select
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            className="w-full border rounded-lg p-3"
          >
            {Array.from({ length: 20 }, (_, i) => i + 1).map((count) => (
              <option key={count} value={count}>
                {count} {count === 1 ? "Person" : "People"}
              </option>
            ))}
          </select>
        </div>

        {message && (
          <p
            className={`text-sm font-medium ${
              success ? "text-green-600" : "text-red-500"
            }`}
          >
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-red-500 hover:bg-red-600
          disabled:bg-gray-400 text-white font-semibold
          py-3 rounded-xl transition"
        >
          {loading ? "Adding Table..." : "Add Table"}
        </button>
      </form>
    </div>
  );
}
