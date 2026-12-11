type Reservation = {
  id: string;
  bookingCode: string;
  customerName: string;
  customerPhone: string;
  guestCount: number;
  reservationDate: Date;
  status: string;
  businessTable: {
    tableNumber: string;
  } | null;
};

export default function ReservationsList({
  reservations,
}: {
  reservations: Reservation[];
}) {
  if (!reservations.length) {
    return (
      <p className="py-8 text-center text-sm text-gray-500">
        No reservations today.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {reservations.map((reservation) => (
        <div
          key={reservation.id}
          className="flex items-center justify-between border-b pb-4"
        >
          <div>
            <p className="font-medium">{reservation.customerName}</p>

            <p className="text-xs text-gray-500">
              {reservation.guestCount} guests
              {" · "}
              {reservation.reservationDate.toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>

            <p className="mt-1 text-xs text-gray-500">
              {reservation.businessTable
                ? `Table ${reservation.businessTable.tableNumber}`
                : "Table not assigned"}
            </p>
          </div>

          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs">
            {reservation.status}
          </span>
        </div>
      ))}
    </div>
  );
}
