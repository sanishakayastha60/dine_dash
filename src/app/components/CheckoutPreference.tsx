"use client";

import { useCart, OrderType } from "@/context/CardContext";

type Props = {
  availability: Record<
    string,
    {
      allowDineIn: boolean;
      allowPickup: boolean;
    }
  >;
};

export default function CheckoutPreferences({ availability }: Props) {
  const { businesses, orderTypes, setOrderType } = useCart();

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Choose Your Order Preferences</h2>

      {businesses.map((business) => {
        const options = availability[business.businessId];

        if (!options) return null;

        return (
          <div key={business.businessId} className="rounded-xl border p-5">
            <h3 className="text-lg font-bold">{business.businessInfo.name}</h3>

            <p className="mt-1 text-sm text-gray-500">
              How would you like to receive your order?
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3">
              {options.allowDineIn && (
                <button
                  type="button"
                  onClick={() => setOrderType(business.businessId, "DINE_IN")}
                  className={`rounded-xl border-2 p-4 transition ${
                    orderTypes[business.businessId] === "DINE_IN"
                      ? "border-[#788653] bg-[#788653]/10"
                      : "border-gray-200"
                  }`}
                >
                  <span className="text-3xl">🍽️</span>
                  <p className="mt-2 font-bold">Dine In</p>
                </button>
              )}

              {options.allowPickup && (
                <button
                  type="button"
                  onClick={() => setOrderType(business.businessId, "PICKUP")}
                  className={`rounded-xl border-2 p-4 transition ${
                    orderTypes[business.businessId] === "PICKUP"
                      ? "border-[#788653] bg-[#788653]/10"
                      : "border-gray-200"
                  }`}
                >
                  <span className="text-3xl">🛍️</span>
                  <p className="mt-2 font-bold">Pickup</p>
                </button>
              )}
            </div>

            {!orderTypes[business.businessId] && (
              <p className="mt-3 text-sm text-red-500">
                Please select an order preference.
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
