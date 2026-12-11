"use client";

import { useEffect, useState } from "react";

import {
  getBusinessReservations,
  confirmReservation,
  rejectReservation,
} from "@/actions/BusinessReservationAction";

import { getBusinessTables } from "@/actions/TableAction";

type Reservation = {
  id: string;
  bookingCode: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  reservationDate: Date;
  guestCount: number;
  specialRequest: string | null;
  status: string;
  businessTable: {
    id: string;
    tableNumber: string;
    capacity: number;
  } | null;
};

type Table = {
  id: string;
  tableNumber: string;
  capacity: number;
  isActive: boolean;
};

export default function ReservationList() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [tables, setTables] = useState<Table[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const [selectedTables, setSelectedTables] = useState<Record<string, string>>(
    {},
  );

  async function loadData() {
    setLoading(true);

    try {
      const [reservationResult, tableResult] = await Promise.all([
        getBusinessReservations(),
        getBusinessTables(),
      ]);

      if (reservationResult.success) {
        setReservations(reservationResult.reservations);
      }

      if (tableResult.success) {
        setTables(tableResult.tables);
      }
    } catch (error) {
      console.error(error);
      setMessage("Failed to load reservations.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleConfirm(reservationId: string) {
    const tableId = selectedTables[reservationId];

    if (!tableId) {
      setMessage("Please select a table first.");
      return;
    }

    const result = await confirmReservation(reservationId, tableId);

    setMessage(result.message);

    if (result.success) {
      await loadData();
    }
  }

  async function handleReject(reservationId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to reject this reservation?",
    );

    if (!confirmed) return;

    const result = await rejectReservation(reservationId);

    setMessage(result.message);

    if (result.success) {
      await loadData();
    }
  }

  const pending = reservations.filter((r) => r.status === "PENDING");

  const confirmed = reservations.filter((r) => r.status === "CONFIRMED");

  const other = reservations.filter(
    (r) => !["PENDING", "CONFIRMED"].includes(r.status),
  );

  function formatDate(date: Date) {
    return new Date(date).toLocaleString();
  }

  if (loading) {
    return <p className="text-gray-500">Loading reservations...</p>;
  }

  return (
    <div className="space-y-8">
      {message && (
        <div className="bg-blue-50 text-blue-700 p-3 rounded-lg">{message}</div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <p className="text-gray-500">Pending</p>
          <h2 className="text-3xl font-bold text-yellow-600">
            {pending.length}
          </h2>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <p className="text-gray-500">Confirmed</p>
          <h2 className="text-3xl font-bold text-green-600">
            {confirmed.length}
          </h2>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <p className="text-gray-500">Other</p>
          <h2 className="text-3xl font-bold text-gray-600">{other.length}</h2>
        </div>
      </div>

      {/* Pending Reservations */}
      <section>
        <h2 className="text-xl font-bold mb-4">Pending Reservations</h2>

        {pending.length === 0 ? (
          <p className="text-gray-500">No pending reservations.</p>
        ) : (
          <div className="grid gap-4">
            {pending.map((reservation) => {
              const suitableTables = tables.filter(
                (table) =>
                  table.isActive && table.capacity >= reservation.guestCount,
              );

              return (
                <div
                  key={reservation.id}
                  className="bg-white border rounded-xl p-5 shadow-sm"
                >
                  <div className="flex flex-wrap justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-lg">
                        {reservation.customerName}
                      </h3>

                      <p className="text-sm text-gray-500">
                        Booking: {reservation.bookingCode}
                      </p>

                      <p className="text-sm">
                        Phone: {reservation.customerPhone}
                      </p>

                      {reservation.customerEmail && (
                        <p className="text-sm">
                          Email: {reservation.customerEmail}
                        </p>
                      )}
                    </div>

                    <span className="h-fit bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-sm">
                      Pending
                    </span>
                  </div>

                  <hr className="my-4" />

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <p>
                      <strong>Date:</strong>{" "}
                      {formatDate(reservation.reservationDate)}
                    </p>

                    <p>
                      <strong>Guests:</strong> {reservation.guestCount}
                    </p>
                  </div>

                  {reservation.specialRequest && (
                    <div className="mt-4 bg-yellow-50 p-3 rounded-lg">
                      <p className="font-semibold text-sm">Special Request</p>

                      <p className="text-sm text-gray-600">
                        {reservation.specialRequest}
                      </p>
                    </div>
                  )}

                  <div className="mt-4">
                    <label className="block text-sm font-semibold mb-2">
                      Allocate Table
                    </label>

                    <select
                      value={selectedTables[reservation.id] || ""}
                      onChange={(e) =>
                        setSelectedTables((prev) => ({
                          ...prev,
                          [reservation.id]: e.target.value,
                        }))
                      }
                      className="w-full border rounded-lg p-3"
                    >
                      <option value="">Select a suitable table</option>

                      {suitableTables.map((table) => (
                        <option key={table.id} value={table.id}>
                          Table {table.tableNumber} - Capacity {table.capacity}
                        </option>
                      ))}
                    </select>

                    {suitableTables.length === 0 && (
                      <p className="text-red-500 text-sm mt-2">
                        No suitable active tables found.
                      </p>
                    )}
                  </div>

                  <div className="flex gap-3 mt-4">
                    <button
                      onClick={() => handleConfirm(reservation.id)}
                      disabled={suitableTables.length === 0}
                      className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-5 py-2 rounded-lg"
                    >
                      Confirm
                    </button>

                    <button
                      onClick={() => handleReject(reservation.id)}
                      className="bg-red-100 hover:bg-red-200 text-red-700 px-5 py-2 rounded-lg"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Confirmed Reservations */}
      <section>
        <h2 className="text-xl font-bold mb-4">Confirmed Reservations</h2>

        {confirmed.length === 0 ? (
          <p className="text-gray-500">No confirmed reservations.</p>
        ) : (
          <div className="grid gap-3">
            {confirmed.map((reservation) => (
              <div
                key={reservation.id}
                className="bg-white border rounded-xl p-5"
              >
                <div className="flex justify-between gap-3">
                  <h3 className="font-bold">{reservation.customerName}</h3>

                  <span className="text-green-600 font-semibold">
                    Confirmed
                  </span>
                </div>

                <p className="text-sm text-gray-500 mt-2">
                  {reservation.bookingCode}
                </p>

                <p className="text-sm mt-2">
                  {formatDate(reservation.reservationDate)}
                </p>

                <p className="text-sm">Guests: {reservation.guestCount}</p>

                <p className="text-sm font-semibold mt-2">
                  Table:{" "}
                  {reservation.businessTable?.tableNumber || "Not assigned"}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Other Reservations */}
      <section>
        <h2 className="text-xl font-bold mb-4">Other Reservations</h2>

        {other.length === 0 ? (
          <p className="text-gray-500">No other reservations.</p>
        ) : (
          <div className="space-y-3">
            {other.map((reservation) => (
              <div
                key={reservation.id}
                className="bg-white border rounded-xl p-4 flex justify-between"
              >
                <div>
                  <p className="font-semibold">{reservation.customerName}</p>

                  <p className="text-sm text-gray-500">
                    {reservation.bookingCode}
                  </p>
                </div>

                <span className="text-sm font-semibold">
                  {reservation.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
