"use client";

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
  const [success, setSuccess] = useState(false);
  const [addedOrderType, setAddedOrderType] = useState<OrderType | null>(null);

  const cartItem = cart.find((item) => item.menuItemId === id);
  const quantity = cartItem?.quantity ?? 0;
  const currentOrderType = orderTypes[businessId];
  const addItem = async (type: OrderType) => {
    try {
      setProcessing(true);
      await addToCart(id, type);
      setAddedOrderType(type);
      setSuccess(true);
      setShowOrderModal(false);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setProcessing(false);
    }
  };

  const handleSelectOrderType = async (type: OrderType) => {
    setOrderType(businessId, type);
    await addItem(type);
  };
  const handleAdd = async () => {
    if (!allowDineIn && !allowPickup) {
      alert("This restaurant is currently not accepting orders.");
      return;
    }

    if (allowDineIn && !allowPickup) {
      await handleSelectOrderType("DINE_IN");
      return;
    }

    if (!allowDineIn && allowPickup) {
      await handleSelectOrderType("PICKUP");
      return;
    }
    if (currentOrderType) {
      await addItem(currentOrderType);
      return;
    }

    setShowOrderModal(true);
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
    <div className="w-64 border rounded-xl shadow-sm overflow-hidden bg-white">
      <div>
        <img
          src={imageUrl || "/bg.jfif"}
          alt={name}
          className="w-full h-44 object-cover"
        />
      </div>

      <div className="p-3">
        <p className="text-sm text-gray-600">{restaurantName}</p>

        <h3 className="font-bold text-lg">{name}</h3>

        <p className="text-sm text-gray-500 line-clamp-2 min-h-10">
          {description || "Delicious food prepared fresh for you."}
        </p>

        <hr className="my-2" />

        <div className="flex justify-between pt-2 items-center">
          <p className="font-semibold">Rs. {price}</p>

          {quantity === 0 ? (
            <button
              onClick={handleAdd}
              disabled={processing}
              className="bg-red-200 px-4 py-1 rounded-xl hover:bg-red-300 disabled:opacity-50"
            >
              {processing ? "Adding..." : "Add"}
            </button>
          ) : (
            <div className="flex items-center gap-3 bg-red-100 rounded-xl px-2 py-1">
              <button
                disabled={processing}
                onClick={() => handleQuantity(quantity - 1)}
                className="font-bold text-lg px-1"
              >
                −
              </button>

              <span className="font-semibold">{quantity}</span>

              <button
                disabled={processing}
                onClick={() => handleQuantity(quantity + 1)}
                className="font-bold text-lg px-1"
              >
                +
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Order Type Modal */}
      {showOrderModal && (
        <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-2">
              How would you like to order?
            </h2>

            <p className="text-gray-500 text-sm mb-4">{restaurantName}</p>

            <div className="grid grid-cols-2 gap-3">
              {allowDineIn && (
                <button
                  disabled={processing}
                  onClick={() => handleSelectOrderType("DINE_IN")}
                  className="border-2 rounded-xl p-4 hover:border-red-500 disabled:opacity-50"
                >
                  <div className="text-3xl">🍽️</div>
                  <h3 className="font-bold mt-2">Dine In</h3>
                  <p className="text-xs text-gray-500">Eat at the restaurant</p>
                </button>
              )}

              {allowPickup && (
                <button
                  disabled={processing}
                  onClick={() => handleSelectOrderType("PICKUP")}
                  className="border-2 rounded-xl p-4 hover:border-red-500 disabled:opacity-50"
                >
                  <div className="text-3xl">🛍️</div>
                  <h3 className="font-bold mt-2">Pickup</h3>
                  <p className="text-xs text-gray-500">Collect your food</p>
                </button>
              )}
            </div>

            <button
              onClick={() => setShowOrderModal(false)}
              className="w-full mt-4 text-gray-500"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {success && (
        <div className="fixed inset-0 z-[100] bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm text-center">
            <div className="text-green-500 text-4xl">✓</div>

            <h2 className="text-xl font-bold mt-2">Added to Cart!</h2>

            <p className="text-gray-500 mt-2">{name} added successfully.</p>

            <p className="text-sm mt-2">
              Order Type:{" "}
              <strong>
                {addedOrderType === "DINE_IN" ? "Dine In" : "Pickup"}
              </strong>
            </p>

            <button
              onClick={() => setSuccess(false)}
              className="mt-5 w-full bg-red-500 text-white py-3 rounded-xl"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
// add lai click garda order ko number dekhine garne
