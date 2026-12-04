"use client";

import { Plus, Minus } from "lucide-react";
import { useCart, OrderType } from "@/context/CardContext";
import { useState } from "react";

type Props = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  restaurantName: string;
  businessId: string;
  allowDineIn: boolean;
  allowPickup: boolean;
};

export default function FoodItemCard({
  id,
  name,
  description,
  price,
  imageUrl,
  restaurantName,
  businessId,
  allowDineIn,
  allowPickup,
}: Props) {
  const { cart, addToCart, updateQuantity, orderTypes, setOrderType } =
    useCart();

  const [processing, setProcessing] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);
  // const [success, setSuccess] = useState(false);
  // const [addedOrderType, setAddedOrderType] = useState<OrderType | null>(null);

  const cartItem = cart.find((item) => item.menuItemId === id);
  const quantity = cartItem?.quantity ?? 0;
  const currentOrderType = orderTypes[businessId];
  const addItem = async (type: OrderType) => {
    try {
      setProcessing(true);
      await addToCart(id, type);
      setShowOrderModal(false);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setProcessing(false);
    }
  };

  const handleSelectOrderType = async (type: OrderType) => {
    sessionStorage.setItem("preferredOrderType", type);
    sessionStorage.setItem("orderPreferenceSelected", "yes");

    setOrderType(businessId, type);
    await addItem(type);
  };

  const handleAdd = async () => {
    const savedPreference = sessionStorage.getItem(
      "preferredOrderType",
    ) as OrderType | null;

    const isCasualViewer =
      sessionStorage.getItem("orderPreferenceSelected") === "explore";

    const selectedType = currentOrderType || savedPreference;

    // Existing preference: add directly.
    if (selectedType) {
      const supported =
        (selectedType === "DINE_IN" && allowDineIn) ||
        (selectedType === "PICKUP" && allowPickup);

      if (supported) {
        await handleSelectOrderType(selectedType);
        return;
      }

      // Do not show another selector.
      alert(
        `This restaurant does not support ${selectedType === "DINE_IN" ? "Dine In" : "Pickup"}.`,
      );
      return;
    }

    // Casual viewer: ask only when attempting to add food.
    if (isCasualViewer) {
      setShowOrderModal(true);
      return;
    }

    // Automatically select if only one option is supported.
    if (allowDineIn && !allowPickup) {
      await handleSelectOrderType("DINE_IN");
      return;
    }

    if (!allowDineIn && allowPickup) {
      await handleSelectOrderType("PICKUP");
      return;
    }

    if (allowDineIn && allowPickup) {
      setShowOrderModal(true);
      return;
    }

    alert("This restaurant is currently not accepting orders.");
  };
  const handleQuantity = async (newQuantity: number) => {
    try {
      setProcessing(true);
      await updateQuantity(id, newQuantity);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setProcessing(false);
    }
  };
  return (
    <>
      <div className="group relative w-full max-w-[280px] overflow-hidden bg-white shadow-md transition-all duration-300 hover:shadow-xl hover:shadow-[0_8px_25px_rgba(0,0,0,0.12)]">
        <span className="absolute left-0 top-0 h-[2px] w-0 z-20 bg-[#788653] transition-all duration-300 group-hover:w-full" />

        <span className="absolute right-0 top-0 h-0 w-[2px] z-20 bg-[#788653] transition-all duration-300 delay-300 group-hover:h-full" />

        <span className="absolute bottom-0 right-0 h-[2px] z-20 w-0 bg-[#788653] transition-all duration-300 delay-500 group-hover:w-full" />

        <span className="absolute bottom-0 left-0 h-0 w-[2px] z-20 bg-[#788653] transition-all duration-300 delay-700 group-hover:h-full" />
        <div className="relative h-48 overflow-hidden bg-gray-100">
          <img
            src={imageUrl || "/bg.jfif"}
            alt={name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />

          <span className="absolute bottom-3 left-3 rounded-md bg-white/95 px-3 py-1 text-xs font-bold text-gray-800 shadow-sm">
            {restaurantName}
          </span>
        </div>

        <div className="p-4">
          <h3 className="text-lg font-bold leading-tight tracking-tight text-gray-900">
            {name}
          </h3>

          <p className="mt-2 min-h-[40px] text-sm font-medium leading-5 text-gray-500 line-clamp-2">
            {description || "Delicious food prepared fresh for you."}
          </p>

          <div className="my-4 border-t border-gray-200" />
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                Price
              </p>

              <p className="text-xl font-extrabold tracking-tight text-gray-900">
                Rs. {price}
              </p>
            </div>

            {quantity === 0 ? (
              <button
                onClick={handleAdd}
                disabled={processing}
                className="bg-[#788653] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#F7F7F2] hover:shadow-xl hover:text-[#788653] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {processing ? (
                  "Adding..."
                ) : (
                  <div className="flex gap-1">
                    <Plus size={20} />
                    <span>Add</span>
                  </div>
                )}
              </button>
            ) : (
              <div className="flex items-center gap-3 rounded-lg border border-emerald-600 bg-[#788653]/10 px-2 py-1.5">
                <button
                  disabled={processing}
                  onClick={() => handleQuantity(quantity - 1)}
                  className="flex h-7 w-7 items-center justify-center rounded-md bg-white text-lg font-bold text-[#788653] shadow-sm hover:bg-[#788653]/20 disabled:opacity-50"
                >
                  <Minus size={20} />
                </button>

                <span className="min-w-5 text-center text-base font-extrabold text-gray-900">
                  {quantity}
                </span>

                <button
                  disabled={processing}
                  onClick={() => handleQuantity(quantity + 1)}
                  className="flex h-7 w-7 items-center justify-center rounded-md bg-[#788653] text-lg font-bold text-white hover:bg-[#788653]/10 hover:text-[#788653] disabled:opacity-50"
                >
                  <Plus size={20} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      {showOrderModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl">
            <h2 className="text-3xl font-bold tracking-tight text-center text-gray-900">
              Choose Order Type
            </h2>

            <p className="mt-1 text-sm font-bold text-[#788653] uppercase text-center">
              {restaurantName}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-4">
              {allowDineIn && (
                <button
                  disabled={processing}
                  onClick={() => handleSelectOrderType("DINE_IN")}
                  className="rounded-xl border-2 border-gray-200 p-5 text-center transition-all hover:border-[#788653] hover:bg-[#788653]/20 disabled:opacity-50"
                >
                  <h3 className="mt-3 font-bold text-gray-900">Dine In</h3>
                  <p className="mt-1 text-xs font-medium text-gray-500">
                    Eat at restaurant
                  </p>
                </button>
              )}

              {allowPickup && (
                <button
                  disabled={processing}
                  onClick={() => handleSelectOrderType("PICKUP")}
                  className="rounded-xl border-2 border-gray-200 p-5 text-center transition-all hover:border-[#788653] hover:bg-[#788653]/20 disabled:opacity-50"
                >
                  <h3 className="mt-3 font-bold text-gray-900">Pickup</h3>
                  <p className="mt-1 text-xs font-medium text-gray-500">
                    Collect your food
                  </p>
                </button>
              )}
            </div>

            <button
              onClick={() => setShowOrderModal(false)}
              className="mt-6 w-full rounded-lg bg-gray-100 py-3 font-bold text-gray-600 transition hover:bg-gray-200"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </>
  );
}
