"use client";

import { useState } from "react";
import ReservationList from "@/app/components/business/ReservationList";
import ManualReservationModal from "@/app/components/business/ManualReservationModal";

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
            <button
              type="button"
              disabled={!businessId}
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center justify-center rounded-lg bg-black px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-gray-800 transition-colors cursor-pointer disabled:opacity-50"
            >
              + Add Manual Reservation
            </button>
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
    </div>
  );
}
