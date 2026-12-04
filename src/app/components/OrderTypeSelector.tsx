"use client";

import { useEffect, useState } from "react";
import { useCart, OrderType } from "@/context/CardContext";

type Props = {
  isLoggedIn: boolean;
};

export default function OrderPreferencePopup({ isLoggedIn }: Props) {
  const { businesses, setOrderType } = useCart();

  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (isLoggedIn) {
      setVisible(false);
      return;
    }

    const exploreSection = document.getElementById("restaurant");

    if (!exploreSection) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !dismissed) {
          setVisible(true);
        }
      },
      {
        threshold: 0.15,
      },
    );

    observer.observe(exploreSection);

    return () => observer.disconnect();
  }, [dismissed]);

  const handleSelect = (type: OrderType) => {
    sessionStorage.setItem("preferredOrderType", type);
    sessionStorage.setItem("orderPreferenceSelected", "yes");

    businesses.forEach((business) => {
      setOrderType(business.businessId, type);
    });
    window.dispatchEvent(new Event("orderPreferenceChanged"));

    setVisible(false);
    setDismissed(true);
  };

  const handleExplore = () => {
    sessionStorage.removeItem("preferredOrderType");
    sessionStorage.setItem("orderPreferenceSelected", "explore");

    setVisible(false);
    setDismissed(true);
  };

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl">
        <div className="text-center">
          <div className="text-5xl">🍽️</div>

          <h2 className="mt-4 text-2xl font-extrabold text-gray-900">
            Welcome! How would you like to enjoy your food?
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Choose your experience or simply explore our restaurants.
          </p>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-4">
          <button
            onClick={() => handleSelect("DINE_IN")}
            className="rounded-xl border-2 border-gray-200 p-5 transition hover:border-[#788653] hover:bg-[#F5F6F0]"
          >
            <div className="text-4xl">🍽️</div>

            <h3 className="mt-3 font-extrabold text-gray-900">Dine In</h3>

            <p className="mt-2 text-xs text-gray-500">
              Enjoy your meal at the restaurant.
            </p>
          </button>

          <button
            onClick={() => handleSelect("PICKUP")}
            className="rounded-xl border-2 border-gray-200 p-5 transition hover:border-[#788653] hover:bg-[#F5F6F0]"
          >
            <div className="text-4xl">🛍️</div>

            <h3 className="mt-3 font-extrabold text-gray-900">Pickup</h3>

            <p className="mt-2 text-xs text-gray-500">
              Collect your order yourself.
            </p>
          </button>
        </div>

        <button
          onClick={handleExplore}
          className="mt-5 w-full rounded-xl border border-gray-200 py-4 font-semibold text-gray-600 transition hover:bg-gray-50 hover:text-[#788653]"
        >
          👀 I'm just exploring
        </button>

        <p className="mt-4 text-center text-xs text-gray-400">
          You can decide your ordering preference later.
        </p>
      </div>
    </div>
  );
}
