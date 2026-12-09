"use client";

import { useState, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCart } from "@/context/CartContext";

export default function CheckoutPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const businessId = searchParams.get("businessId");

  const { cart, loading, orderTypes, refreshCart } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState("");

  // Only show items from the selected restaurant
  const restaurantItems = useMemo(
    () => cart.filter((item) => item.menuItem.business.id === businessId),
    [cart, businessId],
  );

  const restaurant = restaurantItems[0]?.menuItem.business;

  const orderType = businessId ? orderTypes[businessId] : undefined;

  const totalItems = restaurantItems.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  const totalPrice = restaurantItems.reduce(
    (total, item) => total + Number(item.menuItem.price) * item.quantity,
    0,
  );

  async function handleCheckout() {
    try {
      setError("");

      if (!businessId || restaurantItems.length === 0) {
        throw new Error("No items found for this restaurant.");
      }

      if (!orderType) {
        throw new Error("Please select an order type.");
      }

      if (!customerName.trim() || !customerPhone.trim()) {
        throw new Error("Please enter your name and phone number.");
      }

      setPlacingOrder(true);

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          businessId,
          fulfillmentType: orderType,
          customerName,
          customerPhone,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Order failed");
      }

      await refreshCart();

      router.push(`/orders/${data.order.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setPlacingOrder(false);
    }
  }

  if (loading) {
    return <div className="text-center py-20">Loading checkout...</div>;
  }

  if (!businessId || restaurantItems.length === 0) {
    return (
      <div className="text-center py-20">
        <h1 className="text-2xl font-bold">No items found</h1>
        <p className="text-gray-500 mt-2">Please return to your cart.</p>
        <button
          onClick={() => router.push("/cart")}
          className="mt-5 bg-red-500 text-white px-6 py-3 rounded-xl"
        >
          Back to Cart
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-2">Checkout</h1>

      <p className="text-gray-500 mb-8">
        Complete your order from {restaurant.name}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Customer Information */}
        <div className="border rounded-xl p-6">
          <h2 className="text-xl font-bold mb-5">Customer Information</h2>

          <div className="mb-4">
            <label className="block mb-2 font-medium">Full Name</label>

            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Enter your name"
              className="w-full border rounded-lg p-3"
            />
          </div>

          <div className="mb-4">
            <label className="block mb-2 font-medium">Phone Number</label>

            <input
              type="tel"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="Enter your phone number"
              className="w-full border rounded-lg p-3"
            />
          </div>

          {/* Fulfillment Type */}
          <div className="bg-red-50 rounded-xl p-4 mt-5">
            <p className="font-semibold">Order Type</p>

            <div className="flex items-center gap-3 mt-3">
              <span className="text-3xl">
                {orderType === "DINE_IN" ? "🍽️" : "🛍️"}
              </span>

              <div>
                <p className="font-bold">
                  {orderType === "DINE_IN" ? "Dine In" : "Pickup"}
                </p>

                <p className="text-sm text-gray-500">
                  {orderType === "DINE_IN"
                    ? "Enjoy your meal at the restaurant."
                    : "Collect your order from the restaurant."}
                </p>
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-gray-50 rounded-xl p-4 mt-4">
            <p className="font-semibold">Payment Method</p>

            <p className="text-gray-500 text-sm mt-2">
              💵 Cash payment at the restaurant when you arrive.
            </p>

            <p className="text-xs text-gray-400 mt-2">
              No online payment required.
            </p>
          </div>
        </div>

        {/* Order Summary */}
        <div className="border rounded-xl p-6">
          <h2 className="text-xl font-bold mb-5">Order Summary</h2>

          <div className="mb-5">
            <p className="text-sm text-gray-500">Restaurant</p>
            <p className="font-bold text-lg">{restaurant.name}</p>
          </div>

          <div className="space-y-4">
            {restaurantItems.map((item) => (
              <div
                key={item.id}
                className="flex justify-between gap-3 border-b pb-3"
              >
                <div>
                  <p className="font-medium">{item.menuItem.name}</p>

                  <p className="text-sm text-gray-500">
                    Rs. {Number(item.menuItem.price).toFixed(2)} ×{" "}
                    {item.quantity}
                  </p>

                  {!item.menuItem.isAvailable && (
                    <p className="text-sm text-red-500">
                      Currently unavailable
                    </p>
                  )}
                </div>

                <p className="font-semibold">
                  Rs. {(Number(item.menuItem.price) * item.quantity).toFixed(2)}
                </p>
              </div>
            ))}
          </div>

          <div className="border-t mt-5 pt-5 space-y-3">
            <div className="flex justify-between">
              <span>Total Items</span>
              <span>{totalItems}</span>
            </div>

            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>Rs. {totalPrice.toFixed(2)}</span>
            </div>

            <div className="flex justify-between">
              <span>Payment</span>
              <span>Cash</span>
            </div>

            <hr />

            <div className="flex justify-between text-xl font-bold">
              <span>Grand Total</span>
              <span>Rs. {totalPrice.toFixed(2)}</span>
            </div>
          </div>

          {error && <p className="text-red-500 text-sm mt-4">{error}</p>}

          <button
            onClick={handleCheckout}
            disabled={
              placingOrder ||
              !customerName.trim() ||
              !customerPhone.trim() ||
              restaurantItems.some((item) => !item.menuItem.isAvailable)
            }
            className="w-full bg-red-500 text-white py-3 rounded-xl mt-6 font-semibold hover:bg-red-600 disabled:opacity-50"
          >
            {placingOrder ? "Placing Order..." : "Confirm Order"}
          </button>

          <button
            onClick={() => router.push("/cart")}
            className="w-full text-gray-500 mt-4"
          >
            Back to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
