"use client";

import { useState } from "react";
import {
  confirmReservation,
  rejectReservation,
} from "@/actions/BusinessReservationAction";

type Reservation = {
  id: string;
  bookingCode: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  reservationDate: string;
  guestCount: number;
  specialRequest: string | null;
  status: string;
  businessTable: {
    tableNumber: string;
    capacity: number;
  } | null;
};

type Props = {
  initialReservations: Reservation[];
};

export default function ReservationDashboard({ initialReservations }: Props) {
  const [reservations, setReservations] = useState(initialReservations);

  const [filter, setFilter] = useState("ALL");
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const filteredReservations =
    filter === "ALL"
      ? reservations
      : reservations.filter((r) => r.status === filter);

  async function handleConfirm(id: string) {
    setLoadingId(id);
    setMessage("");

    try {
      const result = await confirmReservation(id);

      if (!result.success) {
        setMessage(result.message);
        return;
      }

      setReservations((prev) =>
        prev.map((r) =>
          r.id === id
            ? {
                ...r,
                status: "CONFIRMED",
                businessTable: result.reservation?.businessTable
                  ? {
                      tableNumber: result.reservation.businessTable.tableNumber,
                      capacity: result.reservation.businessTable.capacity,
                    }
                  : null,
              }
            : r,
        ),
      );

      setMessage(result.message);
    } catch {
      setMessage("Something went wrong.");
    } finally {
      setLoadingId(null);
    }
  }

  async function handleReject(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to reject this reservation?",
    );

    if (!confirmed) return;

    setLoadingId(id);
    setMessage("");

    try {
      const result = await rejectReservation(id);

      if (!result.success) {
        setMessage(result.message);
        return;
      }

      setReservations((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: "REJECTED" } : r)),
      );

      setMessage(result.message);
    } catch {
      setMessage("Something went wrong.");
    } finally {
      setLoadingId(null);
    }
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleString();
  }

  function getStatusColor(status: string) {
    switch (status) {
      case "CONFIRMED":
        return "bg-green-100 text-green-700";
      case "PENDING":
        return "bg-yellow-100 text-yellow-700";
      case "REJECTED":
        return "bg-red-100 text-red-700";
      case "COMPLETED":
        return "bg-blue-100 text-blue-700";
      case "CANCELLED":
        return "bg-gray-100 text-gray-700";
      case "NO_SHOW":
        return "bg-purple-100 text-purple-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  }

  return (
    <div>
      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        {[
          "ALL",
          "PENDING",
          "CONFIRMED",
          "REJECTED",
          "COMPLETED",
          "CANCELLED",
          "NO_SHOW",
        ].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              filter === status
                ? "bg-red-500 text-white"
                : "bg-white border hover:bg-gray-100"
            }`}
          >
            {status.replace("_", " ")}
            {status === "ALL"
              ? ` (${reservations.length})`
              : ` (${reservations.filter((r) => r.status === status).length})`}
          </button>
        ))}
      </div>

      {message && (
        <p className="mb-4 bg-blue-50 text-blue-700 p-3 rounded-lg">
          {message}
        </p>
      )}

      {/* Reservation Cards */}
      {filteredReservations.length === 0 ? (
        <div className="bg-white p-10 rounded-xl text-center text-gray-500">
          No reservations found.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredReservations.map((reservation) => (
            <div
              key={reservation.id}
              className="bg-white border rounded-xl p-5 shadow-sm"
            >
              <div className="flex justify-between items-start gap-3">
                <div>
                  <h2 className="font-bold text-lg">
                    {reservation.customerName}
                  </h2>
                  <p className="text-sm text-gray-500">
                    {reservation.bookingCode}
                  </p>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                    reservation.status,
                  )}`}
                >
                  {reservation.status.replace("_", " ")}
                </span>
              </div>

              <hr className="my-4" />

              <div className="space-y-2 text-sm">
                <p>
                  <strong>Phone:</strong> {reservation.customerPhone}
                </p>

                {reservation.customerEmail && (
                  <p>
                    <strong>Email:</strong> {reservation.customerEmail}
                  </p>
                )}

                <p>
                  <strong>Date & Time:</strong>{" "}
                  {formatDate(reservation.reservationDate)}
                </p>

                <p>
                  <strong>Guests:</strong> {reservation.guestCount}
                </p>

                <p>
                  <strong>Table:</strong>{" "}
                  {reservation.businessTable
                    ? `Table ${reservation.businessTable.tableNumber} (Capacity: ${reservation.businessTable.capacity})`
                    : "Not assigned"}
                </p>
              </div>

              {reservation.specialRequest && (
                <div className="mt-4 bg-yellow-50 p-3 rounded-lg">
                  <p className="font-semibold text-sm">Special Request</p>
                  <p className="text-sm text-gray-600 mt-1">
                    {reservation.specialRequest}
                  </p>
                </div>
              )}

              {reservation.status === "PENDING" && (
                <div className="flex gap-3 mt-5">
                  <button
                    disabled={loadingId === reservation.id}
                    onClick={() => handleConfirm(reservation.id)}
                    className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 rounded-lg"
                  >
                    {loadingId === reservation.id ? "Processing..." : "Confirm"}
                  </button>

                  <button
                    disabled={loadingId === reservation.id}
                    onClick={() => handleReject(reservation.id)}
                    className="flex-1 bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white py-2 rounded-lg"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
