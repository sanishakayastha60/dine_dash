"use client";

import { useState } from "react";
import Link from "next/link";

export default function OrderTypeSelector() {
  const [orderType, setOrderType] = useState<"dine-in" | "pickup">("dine-in");

  return (
    <div className="mt-8 w-full max-w-lg">
      <h3 className="font-semibold text-lg mb-3">
        How would you like to order?
      </h3>

      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => setOrderType("dine-in")}
          className={`p-4 rounded-xl border-2 text-left
            transition ${
              orderType === "dine-in"
                ? "border-red-500 bg-red-50"
                : "border-gray-200 bg-white"
            }`}
        >
          <div className="text-2xl mb-2">🍽️</div>
          <h4 className="font-bold">Dine In</h4>
          <p className="text-xs text-gray-500 mt-1">
            Enjoy food at the restaurant
          </p>
        </button>

        <button
          onClick={() => setOrderType("pickup")}
          className={`p-4 rounded-xl border-2 text-left
            transition ${
              orderType === "pickup"
                ? "border-red-500 bg-red-50"
                : "border-gray-200 bg-white"
            }`}
        >
          <div className="text-2xl mb-2">🛍️</div>
          <h4 className="font-bold">Pickup</h4>
          <p className="text-xs text-gray-500 mt-1">
            Order and collect your food
          </p>
        </button>
      </div>

      <Link
        href={`/allBusiness?orderType=${orderType}`}
        className="block text-center mt-4 bg-red-500
          hover:bg-red-600 text-white font-semibold
          py-3 rounded-xl transition"
      >
        Explore Restaurants
      </Link>
    </div>
  );
}
