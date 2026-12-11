import { getDashboardData } from "@/lib/dashboard";
import { getCurrentBusiness } from "@/lib/getCurrentUser";

import StatsCard from "@/app/components/business/dashboard/StatsCard";
import RevenueChart from "@/app/components/business/dashboard/RevenueChart";
import OrdersTable from "@/app/components/business/dashboard/OrdersTable";
import ReservationsList from "@/app/components/business/dashboard/ReservationsList";
import TopPicks from "@/app/components/business/dashboard/TopPicks";

import {
  ShoppingBag,
  Wallet,
  CookingPot,
  PackageCheck,
  Armchair,
  CalendarDays,
} from "lucide-react";

export default async function DashboardPage() {
  const currentBusiness = await getCurrentBusiness();

  if (!currentBusiness) {
    return <div>Business not found.</div>;
  }

  const data = await getDashboardData(currentBusiness.id);

  const { business, stats } = data;

  const statsCards = [
    {
      title: "Today's Orders",
      value: stats.todayOrders,
      description: "Orders received today",
      icon: ShoppingBag,
    },
    {
      title: "Today's Revenue",
      value: `Rs. ${stats.todayRevenue.toLocaleString()}`,
      description: "Paid and completed orders",
      icon: Wallet,
    },

    ...(business.allowPickup
      ? [
          {
            title: "Preparing",
            value: stats.preparingOrders,
            description: "Pickup orders being prepared",
            icon: CookingPot,
          },
          {
            title: "Ready for Pickup",
            value: stats.readyOrders,
            description: "Waiting for customer pickup",
            icon: PackageCheck,
          },
        ]
      : []),

    ...(business.allowDineIn
      ? [
          {
            title: "Total Tables",
            value: stats.totalTables,
            description: "Active restaurant tables",
            icon: Armchair,
          },
          {
            title: "Reservations Today",
            value: stats.reservationsToday,
            description: "Today's reservations",
            icon: CalendarDays,
          },
        ]
      : []),
  ];

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#292D23] tracking-tight">
          Dashboard Overview
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Track your business performance, orders, and reservations.
        </p>
      </div>
      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statsCards.map((card) => (
          <StatsCard key={card.title} {...card} />
        ))}
      </div>

      {/* Revenue and Orders */}
      <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-5">
        <section className="rounded-xl border bg-white p-5 xl:col-span-3">
          <div className="mb-6">
            <h2 className="font-semibold">Revenue Overview</h2>

            <p className="text-sm text-gray-500">
              Revenue over the last 7 days
            </p>
          </div>

          <RevenueChart data={data.revenueChart} />
        </section>

        <section className="rounded-xl border bg-white p-5 xl:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-semibold">Today's Orders</h2>

              <p className="text-sm text-gray-500">Latest customer orders</p>
            </div>

            <a
              href="/business/orders"
              className="text-sm font-medium text-green-600"
            >
              View all
            </a>
          </div>

          <OrdersTable orders={data.recentOrders} />
        </section>
      </div>

      {/* Bottom Section */}
      <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Reservations */}
        {business.allowDineIn && (
          <section className="rounded-xl border bg-white p-5">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="font-semibold">Today's Reservations</h2>

                <p className="text-sm text-gray-500">Upcoming guest bookings</p>
              </div>

              <a
                href="/business/reservations"
                className="text-sm font-medium text-green-600"
              >
                View all
              </a>
            </div>

            <ReservationsList reservations={data.todayReservations} />
          </section>
        )}

        {/* Top Picks */}
        <section className="rounded-xl border bg-white p-5">
          <div className="mb-5">
            <h2 className="font-semibold">Top Picks</h2>

            <p className="text-sm text-gray-500">
              Most popular menu items today
            </p>
          </div>

          <TopPicks products={data.topPicks} />
        </section>
      </div>
    </main>
  );
}
