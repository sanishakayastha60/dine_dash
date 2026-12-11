"use client";

import { useState, useTransition } from "react";
import { updateBusinessVerification } from "@/actions/BusinessInfoAction";

type Business = {
  id: string;
  name: string;
  address: string;
  phoneNumber: string | null;
  businessType: string;
  description: string | null;
  user: {
    id: string;
    name: string | null;
    email: string | null;
  };
  isVerified: boolean;
};

export default function BusinessTable({
  businesses,
}: {
  businesses: Business[];
}) {
  const [isPending, startTransition] = useTransition();
  const [businessList, setBusinessList] = useState(businesses);

  const handleVerification = (id: string, currentStatus: boolean) => {
    startTransition(async () => {
      const result = await updateBusinessVerification(id, !currentStatus);

      if (result.success) {
        setBusinessList((prev) =>
          prev.map((business) =>
            business.id === id
              ? { ...business, isVerified: !currentStatus }
              : business,
          ),
        );
      } else {
        alert(result.message);
      }
    });
  };

  return (
    <div className="w-full overflow-hidden border border-[#E8E9E3] bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-[#EDF0E6] text-[#292D23]">
              <th className="whitespace-nowrap px-5 py-4 text-sm font-semibold">
                Business Name
              </th>
              <th className="whitespace-nowrap px-5 py-4 text-sm font-semibold">
                Owner
              </th>
              <th className="whitespace-nowrap px-5 py-4 text-sm font-semibold">
                Email
              </th>
              <th className="whitespace-nowrap px-5 py-4 text-sm font-semibold">
                Phone
              </th>
              <th className="whitespace-nowrap px-5 py-4 text-sm font-semibold">
                Address
              </th>
              <th className="whitespace-nowrap px-5 py-4 text-sm font-semibold">
                Business Type
              </th>
              <th className="whitespace-nowrap px-5 py-4 text-sm font-semibold">
                Verification
              </th>
              <th className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-center">
                Action
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#EEEEEA]">
            {businessList.map((business) => (
              <tr
                key={business.id}
                className="transition-colors hover:bg-[#FAFAF8]"
              >
                <td className="px-5 py-4 text-sm font-semibold text-[#292D23] whitespace-nowrap">
                  {business.name}
                </td>

                <td className="px-5 py-4 text-sm text-gray-600 whitespace-nowrap">
                  {business.user.name || "N/A"}
                </td>

                <td className="px-5 py-4 text-sm text-gray-600">
                  {business.user.email || "N/A"}
                </td>

                <td className="px-5 py-4 text-sm text-gray-600 whitespace-nowrap">
                  {business.phoneNumber || "N/A"}
                </td>

                <td className="px-5 py-4 text-sm text-gray-600 min-w-[180px]">
                  {business.address}
                </td>

                <td className="px-5 py-4 text-sm text-gray-600 whitespace-nowrap">
                  {business.businessType}
                </td>

                <td className="px-5 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold ${
                      business.isVerified
                        ? "bg-[#EDF0E6] text-[#657346]"
                        : "bg-red-50 text-red-600"
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        business.isVerified ? "bg-[#788653]" : "bg-red-500"
                      }`}
                    />
                    {business.isVerified ? "Verified" : "Not Verified"}
                  </span>
                </td>

                <td className="px-5 py-4 text-center whitespace-nowrap">
                  <button
                    disabled={isPending}
                    onClick={() =>
                      handleVerification(business.id, business.isVerified)
                    }
                    className={`px-4 py-2 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                      business.isVerified
                        ? "bg-red-50 text-red-600 hover:bg-red-100"
                        : "bg-[#788653] text-white hover:bg-[#657346]"
                    }`}
                  >
                    {business.isVerified ? "Unverify" : "Verify"}
                  </button>
                </td>
              </tr>
            ))}

            {businessList.length === 0 && (
              <tr>
                <td colSpan={8} className="px-5 py-12 text-center">
                  <div className="text-[#292D23] font-semibold">
                    No businesses found
                  </div>
                  <p className="mt-2 text-sm text-gray-500">
                    Registered businesses will appear here.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
