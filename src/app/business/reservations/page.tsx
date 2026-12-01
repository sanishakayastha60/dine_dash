import ReservationList from "@/app/components/business/ReservationList";

export default function BusinessReservationsPage() {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Reservation Management</h1>

          <p className="text-gray-500 mt-2">
            Manage your restaurant bookings and allocate tables.
          </p>
        </div>

        <ReservationList />
      </div>
    </div>
  );
}
