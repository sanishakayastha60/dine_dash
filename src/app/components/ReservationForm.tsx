"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  getAvailableTables,
  createReservation,
} from "@/actions/ReservationAction";

type Props = {
  businessId: string;
};

type AvailableTable = {
  id: string;
  tableNumber: string;
  capacity: number;
};

export default function ReservationForm({ businessId }: Props) {
  const router = useRouter();
  const [guestCount, setGuestCount] = useState("2");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [today, setToday] = useState("");
  const [specialRequest, setSpecialRequest] = useState("");

  const [availableTables, setAvailableTables] = useState<AvailableTable[]>([]);
  const [loading, setLoading] = useState(false);
  const [availabilityMessage, setAvailabilityMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");

  useEffect(() => {
    const currentDate = new Date();
    const formattedDate = [
      currentDate.getFullYear(),
      String(currentDate.getMonth() + 1).padStart(2, "0"),
      String(currentDate.getDate()).padStart(2, "0"),
    ].join("-");

    setToday(formattedDate);
  }, []);
  // Check table availability
  useEffect(() => {
    if (!date || !time || !guestCount) {
      setAvailableTables([]);
      setAvailabilityMessage("");
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function checkAvailability() {
      setLoading(true);
      setAvailableTables([]);
      setAvailabilityMessage("");

      try {
        const result = await getAvailableTables({
          businessId,
          date,
          time,
          guestCount: Number(guestCount),
        });

        if (cancelled) return;

        setAvailableTables(result.tables);
        setAvailabilityMessage(result.message);
      } catch (error) {
        if (cancelled) return;

        console.error("Availability check failed:", error);

        setAvailableTables([]);
        setAvailabilityMessage(
          "Unable to check availability. Please try again.",
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    checkAvailability();

    return () => {
      cancelled = true;
    };
  }, [businessId, date, time, guestCount]);

  // Submit reservation
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading || submitting) return;

    if (!date || !time) {
      setSubmitMessage("Please select a reservation date and time.");
      return;
    }

    // Special requests can be submitted without immediate table allocation.
    if (!specialRequest.trim() && availableTables.length === 0) {
      setSubmitMessage("No available tables for your selection.");
      return;
    }

    setSubmitting(true);
    setSubmitMessage("");

    try {
      const result = await createReservation({
        businessId,
        date,
        time,
        guestCount: Number(guestCount),
        name,
        phone,
        email,
        specialRequest,
      });

      if (!result.success) {
        setSubmitMessage(result.message);
        return;
      }

      router.push(`/reservation/${result.reservation?.bookingCode}`);
    } catch (error) {
      console.error("Reservation submission error:", error);

      setSubmitMessage("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const hasSpecialRequest = specialRequest.trim().length > 0;

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl shadow-sm p-6 space-y-5"
    >
      <h2 className="text-xl font-bold">Reservation Details</h2>

      {/* Guest Count */}
      <div>
        <label className="block font-medium mb-2">Number of Guests</label>

        <select
          value={guestCount}
          onChange={(e) => setGuestCount(e.target.value)}
          className="w-full border rounded-lg p-3"
        >
          {Array.from({ length: 12 }, (_, i) => i + 1).map((count) => (
            <option key={count} value={count}>
              {count} {count === 1 ? "Guest" : "Guests"}
            </option>
          ))}
        </select>
      </div>

      {/* Date and Time */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block font-medium mb-2">Reservation Date</label>

          <input
            type="date"
            required
            min={today || undefined}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full border rounded-lg p-3"
          />
        </div>

        <div>
          <label className="block font-medium mb-2">Reservation Time</label>

          <input
            type="time"
            required
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="w-full border rounded-lg p-3"
          />
        </div>
      </div>

      {/* Availability */}
      {date && time && (
        <div className="rounded-xl border p-4">
          <h3 className="font-semibold mb-3">Table Availability</h3>

          {loading ? (
            <p className="text-gray-500">Checking available tables...</p>
          ) : availableTables.length > 0 ? (
            <div className="space-y-2">
              <p className="text-green-600 font-medium">
                {availableTables.length} suitable table(s) available!
              </p>

              {availableTables.map((table) => (
                <div
                  key={table.id}
                  className="flex justify-between bg-green-50 rounded-lg p-3"
                >
                  <span>Table {table.tableNumber}</span>

                  <span className="text-sm text-gray-600">
                    Capacity: {table.capacity}
                  </span>
                </div>
              ))}

              <p className="text-xs text-gray-500 mt-2">
                Your table will be assigned when the reservation is confirmed.
              </p>
            </div>
          ) : (
            <p className="text-red-500">
              {availabilityMessage || "No available tables."}
            </p>
          )}
        </div>
      )}

      <hr />

      <h2 className="text-xl font-bold">Customer Information</h2>

      {/* Name */}
      <div>
        <label className="block font-medium mb-2">Full Name</label>

        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter your full name"
          className="w-full border rounded-lg p-3"
        />
      </div>

      {/* Phone */}
      <div>
        <label className="block font-medium mb-2">Phone Number</label>

        <input
          type="tel"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Enter your phone number"
          className="w-full border rounded-lg p-3"
        />
      </div>

      {/* Email */}
      <div>
        <label className="block font-medium mb-2">Email (Optional)</label>

        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          className="w-full border rounded-lg p-3"
        />
      </div>

      {/* Special Request */}
      <div>
        <label className="block font-medium mb-2">
          Special Requests (Optional)
        </label>

        <textarea
          value={specialRequest}
          onChange={(e) => setSpecialRequest(e.target.value)}
          placeholder="Birthday decoration, window seating, etc."
          rows={4}
          className="w-full border rounded-lg p-3"
        />
      </div>

      {/* Special Request Notice */}
      {hasSpecialRequest && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <p className="text-sm text-yellow-800">
            Your reservation will require restaurant approval because you have
            added a special request.
          </p>
        </div>
      )}

      {/* Submission Message */}
      {submitMessage && (
        <p className="text-sm font-medium text-center">{submitMessage}</p>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={
          loading ||
          submitting ||
          (!hasSpecialRequest && availableTables.length === 0)
        }
        className="w-full bg-red-500 hover:bg-red-600
        disabled:bg-gray-400 disabled:cursor-not-allowed
        text-white font-semibold py-3 rounded-xl"
      >
        {submitting
          ? "Submitting..."
          : hasSpecialRequest
            ? "Request Reservation"
            : "Confirm Reservation"}
      </button>
    </form>
  );
}
