import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";

type Props = {
  params: Promise<{
    bookingCode: string;
  }>;
};

export default async function ReservationConfirmation({ params }: Props) {
  const { bookingCode } = await params;

  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <p className="text-gray-500">Loading reservation...</p>
        </div>
      }
    >
      <ReservationDetails bookingCode={bookingCode} />
    </Suspense>
  );
}

async function ReservationDetails({ bookingCode }: { bookingCode: string }) {
  const reservation = await prisma.reservation.findUnique({
    where: {
      bookingCode,
    },
    include: {
      businessInfo: {
        select: {
          name: true,
          address: true,
          phoneNumber: true,
        },
      },
      businessTable: {
        select: {
          tableNumber: true,
          capacity: true,
        },
      },
    },
  });

  if (!reservation) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-md max-w-lg w-full p-8">
        <div className="text-center mb-6">
          <div className="text-5xl mb-3">
            {reservation.status === "CONFIRMED" ? "🎉" : "⏳"}
          </div>

          <h1 className="text-2xl font-bold">
            {reservation.status === "CONFIRMED"
              ? "Reservation Confirmed!"
              : "Reservation Submitted!"}
          </h1>

          <p className="text-gray-500 mt-2">
            {reservation.status === "CONFIRMED"
              ? "Your table has been reserved successfully."
              : "Your reservation is waiting for restaurant approval."}
          </p>
        </div>

        <div className="border rounded-xl p-4 space-y-3">
          <div className="flex justify-between">
            <span className="text-gray-500">Booking Code</span>
            <span className="font-bold">{reservation.bookingCode}</span>
          </div>

          <hr />

          <div className="flex justify-between">
            <span className="text-gray-500">Restaurant</span>
            <span className="font-semibold">
              {reservation.businessInfo.name}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-500">Date</span>
            <span>{reservation.reservationDate.toLocaleDateString()}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-500">Time</span>
            <span>
              {reservation.reservationDate.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-500">Guests</span>
            <span>{reservation.guestCount}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-500">Table</span>
            <span>
              {reservation.businessTable
                ? reservation.businessTable.tableNumber
                : "Pending allocation"}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-500">Status</span>
            <span className="font-semibold">{reservation.status}</span>
          </div>

          <hr />

          <div>
            <p className="text-gray-500 text-sm">Restaurant Address</p>
            <p>{reservation.businessInfo.address}</p>
          </div>
        </div>

        <Link
          href="/"
          className="block text-center mt-6 bg-red-500 hover:bg-red-600 text-white py-3 rounded-xl font-semibold"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
