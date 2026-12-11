import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { getCurrentBusiness } from "@/lib/getCurrentUser";
import BusinessHeader from "@/app/components/business/HeaderBusiness";
import Sidebar from "@/app/components/Sidebar";

export default function BusinessLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<BusinessLayoutSkeleton />}>
      <BusinessLayoutContent>{children}</BusinessLayoutContent>
    </Suspense>
  );
}

// Async component: all dynamic data access happens here
async function BusinessLayoutContent({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();
  const business = await getCurrentBusiness();

  if (!business) {
    redirect("/business/login");
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <div className="min-w-0 flex-1">
        <BusinessHeader
          businessName={business.name}
          userName={business.name}
          userEmail=""
        />

        <main className="p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}

// Loading fallback
function BusinessLayoutSkeleton() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <div className="hidden w-64 animate-pulse bg-white lg:block" />

      <div className="min-w-0 flex-1">
        <div className="h-[76px] animate-pulse border-b bg-white" />

        <main className="space-y-6 p-4 md:p-8">
          <div className="h-8 w-48 animate-pulse rounded bg-gray-200" />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-32 animate-pulse rounded-xl bg-white"
              />
            ))}
          </div>

          <div className="h-72 animate-pulse rounded-xl bg-white" />
        </main>
      </div>
    </div>
  );
}
