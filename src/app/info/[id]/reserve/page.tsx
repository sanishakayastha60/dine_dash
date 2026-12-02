import ReservationForm from "@/app/components/ReservationForm";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function ReservationPage({ params }: Props) {
  const { id } = await params;

  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">Make a Reservation</h1>

          <p className="text-gray-500 mt-2">Reserve your table with us.</p>
        </div>

        <ReservationForm businessId={id} />
      </div>
    </main>
  );
}
