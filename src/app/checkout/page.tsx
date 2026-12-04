"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CardContext";

export default function CheckoutPage() {
  const router = useRouter();

  const { cart, loading, orderTypes, refreshCart } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState("");

  const groupedItems = useMemo(() => {
    return cart.reduce<Record<string, typeof cart>>((groups, item) => {
      const businessId = item.menuItem.business.id;

      if (!groups[businessId]) {
        groups[businessId] = [];
      }

      groups[businessId].push(item);

      return groups;
    }, {});
  }, [cart]);

  const totalItems = cart.reduce((total, item) => total + item.quantity, 0);

  const totalPrice = cart.reduce(
    (total, item) => total + Number(item.menuItem.price) * item.quantity,
    0,
  );

  async function handleCheckout() {
    try {
      setError("");

      if (cart.length === 0) {
        throw new Error("Your cart is empty.");
      }

      if (!customerName.trim() || !customerPhone.trim()) {
        throw new Error("Please enter your name and phone number.");
      }

      for (const businessId of Object.keys(groupedItems)) {
        if (!orderTypes[businessId]) {
          throw new Error("Please select an order type for every restaurant.");
        }
      }

      if (cart.some((item) => !item.menuItem.isAvailable)) {
        throw new Error("Some items are unavailable. Please update your cart.");
      }

      setPlacingOrder(true);

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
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
    return <div className="py-20 text-center">Loading checkout...</div>;
  }

  if (cart.length === 0) {
    return (
      <div className="py-20 text-center">
        <h1 className="text-2xl font-bold">Your cart is empty</h1>

        <button
          onClick={() => router.push("/")}
          className="mt-5 bg-[#292D23] px-6 py-3 text-white"
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="mb-2 text-3xl font-bold">Checkout</h1>

      <p className="mb-8 text-gray-500">
        Review your orders from all restaurants.
      </p>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        {/* Customer Information */}
        <section className="rounded-xl border p-6">
          <h2 className="mb-5 text-xl font-bold">Customer Information</h2>

          <div className="mb-4">
            <label className="mb-2 block font-medium">Full Name</label>

            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Enter your name"
              className="w-full rounded-lg border p-3"
            />
          </div>

          <div className="mb-4">
            <label className="mb-2 block font-medium">Phone Number</label>

            <input
              type="tel"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="Enter your phone number"
              className="w-full rounded-lg border p-3"
            />
          </div>

          <div className="mt-6 rounded-xl bg-gray-50 p-4">
            <h3 className="font-semibold">Payment Method</h3>

            <p className="mt-2 text-sm text-gray-500">
              💵 Cash payment at the restaurant when you arrive.
            </p>
          </div>
        </section>

        {/* Order Summary */}
        <section className="rounded-xl border p-6">
          <h2 className="mb-5 text-xl font-bold">Order Summary</h2>

          <div className="space-y-7">
            {Object.entries(groupedItems).map(([businessId, items]) => {
              const restaurant = items[0].menuItem.business;

              const subtotal = items.reduce(
                (total, item) =>
                  total + Number(item.menuItem.price) * item.quantity,
                0,
              );

              const orderType = orderTypes[businessId];

              return (
                <div key={businessId} className="border-b pb-5">
                  <h3 className="text-lg font-bold">{restaurant.name}</h3>

                  <span className="mt-2 inline-block rounded-full bg-[#F0F2E9] px-3 py-1 text-xs font-semibold text-[#788653]">
                    {orderType === "DINE_IN" ? "🍽️ Dine In" : "🛍️ Pickup"}
                  </span>

                  <div className="mt-4 space-y-3">
                    {items.map((item) => (
                      <div key={item.id} className="flex justify-between gap-3">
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
                          Rs.{" "}
                          {(
                            Number(item.menuItem.price) * item.quantity
                          ).toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex justify-between border-t pt-3 font-semibold">
                    <span>Restaurant Total</span>
                    <span>Rs. {subtotal.toFixed(2)}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Grand Total */}
          <div className="mt-5 space-y-3">
            <div className="flex justify-between">
              <span>Total Items</span>
              <span>{totalItems}</span>
            </div>

            <div className="flex justify-between text-xl font-extrabold">
              <span>Grand Total</span>
              <span>Rs. {totalPrice.toFixed(2)}</span>
            </div>
          </div>

          {error && (
            <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            onClick={handleCheckout}
            disabled={
              placingOrder ||
              !customerName.trim() ||
              !customerPhone.trim() ||
              cart.some((item) => !item.menuItem.isAvailable)
            }
            className="mt-6 w-full bg-[#292D23] py-4 font-bold tracking-widest text-white transition hover:bg-[#788653] disabled:opacity-50"
          >
            {placingOrder ? "PLACING ORDER..." : "CONFIRM ALL ORDERS"}
          </button>

          <button
            onClick={() => router.push("/")}
            className="mt-4 w-full py-2 text-gray-500"
          >
            Continue Shopping
          </button>
        </section>
      </div>
    </main>
  );
}
