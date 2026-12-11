import { getPublicBusinessInfo } from "@/actions/BusinessInfoAction";
import Link from "next/link";
import BusinessSearch from "@/app/components/search/BusinessSearch";
import { Suspense } from "react";

async function AllBusinessesContent() {
  const result = await getPublicBusinessInfo();
  const businesses = result.businesses;

  return (
    <main className="min-h-screen bg-white">
      <section className="px-4 py-12 md:px-8 md:py-16">
        <div className="">
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-[#788653]">
                Discover All Businesses
              </p>

              <h2 className="font-[var(--font-syne)] text-3xl font-bold text-[#292D23] md:text-4xl">
                All Businesses
              </h2>
            </div>

            <div className="inline-flex w-fit items-center border border-[#788653]/30 px-5 py-3">
              <span className="text-sm font-semibold tracking-wide text-[#292D23]">
                <span className="text-emerald-700">{businesses.length}</span>{" "}
                Businesses Available
              </span>
            </div>
          </div>

          <div className="h-px w-full bg-gray-200 mb-10" />

          {businesses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <h3 className="font-[var(--font-syne)] text-2xl font-bold text-[#292D23]">
                No Businesses Yet
              </h3>

              <p className="mt-3 max-w-md text-sm leading-6 text-gray-500">
                We are working on bringing more amazing businesses to you.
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
            <BusinessSearch businesses={businesses} />
          )}
        </div>
      </section>
      {/* Bottom CTA */}
      <section className="px-4 pb-16 md:px-8">
        <div className="relative flex flex-col items-center justify-between gap-6 overflow-hidden bg-[#292D23] px-6 py-10 text-center text-white md:flex-row md:px-12 md:py-12 md:text-left">
          <div className="pointer-events-none absolute -right-16 -top-10 h-56 w-56 rounded-full bg-[#788653]/20 blur-3xl" />

          <div className="relative z-10">
            <h2 className="font-[var(--font-syne)] text-2xl font-bold md:text-3xl">
              Own a Business?
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-300">
              Join our platform and bring your business closer to customers.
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

export default function AllBusinessesPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-white px-4 py-12">
          <p className="text-center text-gray-500">Loading businesses...</p>
        </main>
      }
    >
      <AllBusinessesContent />
    </Suspense>
  );
}
