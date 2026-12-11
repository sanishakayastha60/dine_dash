import { getAllPublicMenuItems } from "@/actions/MenuItemAction";
import FoodSearch from "@/app/components/search/FoodSearch";
import Link from "next/link";
import { Suspense } from "react";

async function AllFoodItemsContent() {
  const result = await getAllPublicMenuItems();
  const foodItems = result.menuItems ?? [];

  return (
    <main className="min-h-screen bg-white">
      <section className="px-4 py-12 md:px-8 md:py-16">
        <div>
          {/* Page Header */}
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h1 className="font-[var(--font-syne)] text-3xl font-bold text-[#292D23] md:text-4xl">
                All Food Items
              </h1>
            </div>
          </div>
          <div className="mb-10 h-px w-full bg-gray-200" />

          {/* Food Items */}
          {foodItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <h2 className="font-[var(--font-syne)] text-2xl font-bold text-[#292D23]">
                No Food Items Yet
              </h2>

              <p className="mt-3 max-w-md text-sm leading-6 text-gray-500">
                We are working on bringing more delicious food items to you.
                Please check back soon!
              </p>

              <Link
                href="/"
                className="mt-7 bg-[#292D23] px-7 py-3 text-sm font-semibold tracking-widest text-white transition-all hover:bg-[#788653]"
              >
                BACK TO HOME
              </Link>
            </div>
          ) : (
            <FoodSearch foodItems={foodItems} />
          )}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="px-4 pb-16 md:px-8">
        <div className="relative flex flex-col items-center justify-between gap-6 overflow-hidden bg-[#292D23] px-6 py-10 text-center text-white md:flex-row md:px-12 md:py-12 md:text-left">
          <div className="pointer-events-none absolute -right-16 -top-10 h-56 w-56 rounded-full bg-[#788653]/20 blur-3xl" />

          <div className="relative z-10">
            <h2 className="font-[var(--font-syne)] text-2xl font-bold md:text-3xl">
              Own a Restaurant?
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-300">
              Join our platform, showcase your delicious food, and reach more
              customers.
            </p>
          </div>

          <Link
            href="/business/signup"
            className="relative z-10 bg-[#788653] px-7 py-4 text-sm font-bold tracking-widest text-white transition-all hover:bg-[#91A36A] hover:shadow-lg"
          >
            REGISTER YOUR BUSINESS
          </Link>
        </div>
      </section>
    </main>
  );
}
export default function AllFoodItemsPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-white px-4 py-12">
          <p className="text-center text-gray-500">Loading food items...</p>
        </main>
      }
    >
      <AllFoodItemsContent />
    </Suspense>
  );
}
