import { getPublicBusinessById } from "@/actions/BusinessInfoAction";
import { getPublicMenuItemsByBusinessId } from "@/actions/MenuItemAction";
import FoodItemCard from "@/app/components/FoodItemCard";
import BusinessMenu from "@/app/components/menu/BusinessMenu";
import BusinessPageSkeleton from "@/app/components/BusinessPageSkeleton";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Phone, Home } from "lucide-react";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

async function BusinessDetailsContent({ params }: Props) {
  const { id } = await params;

  const result = await getPublicBusinessById(id);

  if (!result.success || !result.business) {
    notFound();
  }

  const business = result.business;
  const menuItemsResult = await getPublicMenuItemsByBusinessId(id);
  const menuItems = menuItemsResult.menuItems.map((item) => ({
    ...item,
    price: Number(item.price),
    imageUrl: item.imageUrl ?? "",
    menuSection: String(item.menuSection),
  }));

  return (
    <main className="min-h-screen bg-white">
      {/* Business Hero Header */}
      <section className="relative h-[450px] w-full overflow-hidden bg-[#292D23] md:h-[550px]">
        {/* Main Cover Image */}
        <Image
          src={business.coverUrl || "/bg.jfif"}
          alt={business.name}
          fill
          priority
          unoptimized
          className="object-cover object-center"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-[#171B14] via-[#292D23]/60 to-black/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#292D23]/70 via-transparent to-transparent" />

        {business.specialNotice && (
          <div className="animate-notice-reveal absolute right-5 top-5 z-20 w-[calc(100%-2.5rem)] max-w-sm overflow-hidden border-l-4 border-[#B66A42] bg-[#FFFDF5] p-5 shadow-2xl md:right-10 md:top-10">
            <div className="flex items-center gap-3">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#B66A42]">
                  Important Notice
                </p>
              </div>
            </div>

            <p className="mt-4 text-sm leading-6 text-[#292D23]">
              {business.specialNotice}
            </p>
          </div>
        )}

        {/* Back Button */}
        <div className="absolute left-0 top-0 z-20 p-5 md:p-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 border border-white/30 bg-[#292D23]/50 px-5 py-3 text-sm font-medium text-white shadow-lg backdrop-blur-md transition-all hover:bg-[#788653]"
          >
            ← Back to Home
          </Link>
        </div>

        <div className="absolute inset-x-0 bottom-0 z-10">
          <div className=" px-5 pb-10 md:px-10 md:pb-16">
            <div className="flex flex-col gap-6">
              <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
                {business.logoUrl && (
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden border-2 border-white/80 bg-white shadow-2xl md:h-28 md:w-28">
                    <Image
                      src={business.logoUrl}
                      alt={`${business.name} logo`}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                )}

                <div>
                  <p className="mt-2 text-xs font-medium tracking-tight text-gray-200 md:text-base">
                    {business.businessType}
                  </p>
                  <h1 className="font-[var(--font-syne)] text-2xl font-extrabold leading-tight text-white drop-shadow-2xl sm:text-4xl md:text-6xl">
                    {business.name}
                  </h1>
                  <p className="whitespace-pre-line text-sm leading-8 text-gray-300 md:text-base">
                    {business.description || "No description available."}
                  </p>
                </div>
              </div>
              <div className="flex flex-col gap-4 border-t border-white/30 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-3">
                  {business.allowDineIn && (
                    <span className="border border-white/30 bg-white/15 px-4 py-3 text-sm font-semibold text-white shadow-lg backdrop-blur-md">
                      Dine-in Available
                    </span>
                  )}

                  {business.allowPickup && (
                    <span className="border border-[#A8B88A]/50 bg-[#788653]/80 px-4 py-3 text-sm font-semibold text-white shadow-lg backdrop-blur-md">
                      Pickup Available
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className=" px-4 py-10 md:px-8 lg:py-14">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-4">
          <section className="min-w-0 lg:col-span-3">
            <BusinessMenu
              menuItems={menuItems}
              business={{
                id: business.id,
                name: business.name,
                allowDineIn: business.allowDineIn,
                allowPickup: business.allowPickup,
              }}
            />
          </section>

          <aside className="h-fit border border-gray-100 bg-[#F9FAF7] p-4 shadow-sm lg:sticky lg:top-8 lg:col-span-1 md:p-6">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-[#788653]">
              Get in Touch
            </p>

            <h2 className="mb-6 font-[var(--font-syne)] text-2xl font-bold text-[#292D23]">
              Contact Information
            </h2>

            <div className="space-y-6">
              {/* Address */}
              <div className="flex items-start gap-2">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#788653]/10">
                  <MapPin size={18} className="text-[#788653]" />
                </div>

                <div className="min-w-0 flex-1 pt-0.5">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Phone Number
                  </p>

                  <p className="break-all text-sm font-medium leading-6 text-[#292D23]">
                    {business.phoneNumber || "Not provided"}
                  </p>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-start gap-2">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#788653]/10">
                  <Phone size={18} className="text-[#788653]" />
                </div>

                <div className="min-w-0 flex-1 pt-0.5">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Phone Number
                  </p>

                  <p className="break-all text-sm font-medium leading-6 text-[#292D23]">
                    {business.phoneNumber || "Not provided"}
                  </p>
                </div>
              </div>

              {/* Business Type */}
              <div className="flex items-start gap-2">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#788653]/10">
                  <Home size={18} className="text-[#788653]" />
                </div>

                <div className="min-w-0 flex-1 pt-0.5">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Phone Number
                  </p>

                  <p className="break-all text-sm font-medium leading-6 text-[#292D23]">
                    {business.phoneNumber || "Not provided"}
                  </p>
                </div>
              </div>
            </div>

            {business.allowDineIn && (
              <div className="mt-8 border-t border-gray-200 pt-6">
                <p className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500">
                  Want to Dine In?
                </p>

                <Link
                  href={`/reservation/${business.id}`}
                  className="group flex w-full items-center justify-center gap-3 bg-[#292D23] px-5 py-4 text-sm font-bold tracking-widest text-white shadow-md transition-all duration-300 hover:bg-[#788653] hover:shadow-lg"
                >
                  RESERVE A TABLE
                </Link>
              </div>
            )}
          </aside>
        </div>

        {/* Bottom CTA - Keep your existing CTA here */}
      </div>

      <div className=" px-4 md:px-8">
        {/* Bottom CTA */}
        <section className="relative mb-12 overflow-hidden bg-[#292D23] px-6 py-10 text-center text-white md:px-12 md:py-12">
          <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#788653]/20 blur-3xl" />

          <div className="relative z-10">
            <h2 className="font-[var(--font-syne)] text-2xl font-bold md:text-3xl">
              Hungry? Let's Get Started.
            </h2>

            <p className="mt-3 text-sm text-gray-300">
              Explore more restaurants and discover your next favorite meal.
            </p>

            <Link
              href="/allBusiness"
              className="mt-7 inline-block bg-[#788653] px-8 py-4 text-sm font-bold tracking-widest text-white transition-colors hover:bg-[#91A36A]"
            >
              EXPLORE MORE BUSINESSES
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

export default async function BusinessDetailsPage({ params }: Props) {
  return (
    <Suspense fallback={<BusinessPageSkeleton />}>
      <BusinessDetailsContent params={params} />
    </Suspense>
  );
}
