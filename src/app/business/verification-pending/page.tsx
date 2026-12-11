import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { prisma } from "@/lib/prisma";

export default function VerificationPendingPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center">
          <p className="text-gray-500">Loading verification status...</p>
        </main>
      }
    >
      <VerificationPendingContent />
    </Suspense>
  );
}

async function VerificationPendingContent() {
  await connection();

  const session = await getCurrentUser();

  if (!session?.id || session.role !== "BUSINESS") {
    redirect("/login");
  }

  const business = await prisma.businessInfo.findUnique({
    where: {
      userId: session.id,
    },
  });

  if (!business) {
    redirect("/business/signup");
  }

  if (business.isVerified) {
    redirect("/business");
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#FAFAF8] px-4">
      <div className="max-w-lg w-full bg-white border border-[#E8E9E3] p-8 text-center shadow-md">
        <div className="text-5xl mb-5">⏳</div>

        <h1 className="text-2xl font-bold text-[#292D23]">
          Verification in Progress
        </h1>

        <p className="mt-4 text-gray-600">Hello, {business.name}!</p>

        <p className="mt-3 text-gray-500 leading-7">
          Your business registration has been received. Our administration team
          is currently reviewing your business information.
        </p>

        <div className="mt-6 bg-yellow-50 border border-yellow-200 p-4">
          <p className="font-semibold text-yellow-800">
            Status: Pending Verification
          </p>
        </div>

        <p className="mt-6 text-sm text-gray-500">
          You will be able to access your business dashboard once your business
          has been approved.
        </p>
      </div>
    </main>
  );
}
