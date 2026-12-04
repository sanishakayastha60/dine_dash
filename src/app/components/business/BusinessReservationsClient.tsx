"use client";

import { useState } from "react";
import ReservationList from "@/app/components/business/ReservationList";
import ManualReservationModal from "@/app/components/business/ManualReservationModal";
import { createTable } from "@/actions/TableAction";

interface TableOption {
  id: string;
  tableNumber: string;
  capacity: number;
}

interface BusinessReservationsClientProps {
  businessId: string;
  allowDineIn: boolean;
  tables: TableOption[];
}

export default function BusinessReservationsClient({
  businessId,
  allowDineIn,
  tables,
}: BusinessReservationsClientProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [showTableModal, setShowTableModal] = useState(false);
  const [tableNumber, setTableNumber] = useState("");
  const [capacity, setCapacity] = useState(2);
  const [creating, setCreating] = useState(false);

  const handleCreateTable = async () => {
    if (!tableNumber.trim()) {
      alert("Please enter a table number");
      return;
    }

    try {
      setCreating(true);

      const result = await createTable(tableNumber, capacity);

      if (!result.success) {
        alert(result.message);
        return;
      }

      alert("Table created successfully!");

      setTableNumber("");
      setCapacity(2);
      setShowTableModal(false);

      window.location.reload();
    } catch (error) {
      console.error("CREATE TABLE ERROR:", error);
      alert("Failed to create table");
    } finally {
      setCreating(false);
    }
  };

  const handleSuccess = () => {
    setIsModalOpen(false);
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Reservation Management
            </h1>
            <p className="text-gray-500 mt-2">
              Manage your restaurant bookings and allocate tables.
            </p>
          </div>
          {allowDineIn && (
            <div>
              <button
                type="button"
                disabled={!businessId}
                onClick={() => setIsModalOpen(true)}
                className="inline-flex items-center justify-center rounded-lg bg-black px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-gray-800 transition-colors cursor-pointer disabled:opacity-50"
              >
                + Add Manual Reservation
              </button>
              <button
                onClick={() => setShowTableModal(true)}
                className="bg-black text-white px-5 py-2.5 rounded-lg hover:bg-gray-800"
              >
                + Create Table
              </button>
            </div>
          )}
        </div>

        {!businessId ? (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            No business profile was found for your account.
          </div>
        ) : !allowDineIn ? (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            This business is configured for pickup only. Reservations are not
            allowed.
          </div>
        ) : (
          <>
            <ReservationList key={refreshKey} />
            <ManualReservationModal
              isOpen={isModalOpen}
              businessId={businessId}
              tables={tables}
              onClose={() => setIsModalOpen(false)}
              onSuccess={handleSuccess}
            />
          </>
        )}
      </div>
      {showTableModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Create New Table</h2>

              <button
                onClick={() => setShowTableModal(false)}
                className="text-2xl text-gray-500"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Table Number
                </label>

                <input
                  type="text"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  placeholder="e.g. 01"
                  className="w-full border rounded-lg p-3"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Seating Capacity
                </label>

                <input
                  type="number"
                  min={1}
                  max={50}
                  value={capacity}
                  onChange={(e) => setCapacity(Number(e.target.value))}
                  className="w-full border rounded-lg p-3"
                />
              </div>

              <button
                onClick={handleCreateTable}
                disabled={creating || !tableNumber.trim()}
                className="w-full bg-black text-white py-3 rounded-lg disabled:opacity-50"
              >
                {creating ? "Creating..." : "Create Table"}
              </button>

              <button
                onClick={() => setShowTableModal(false)}
                className="w-full text-gray-500 py-2"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
