"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCart, type OrderType } from "@/context/CartContext";

type SessionUser = {
  id: string;
  name?: string | null;
  email?: string | null;
};

export default function CheckoutPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const businessId = searchParams.get("businessId");

  const { cart, loading, orderTypes, setOrderType, refreshCart } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  const [user, setUser] = useState<SessionUser | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState("");

  // Fetch NextAuth v4 session
  useEffect(() => {
    async function getSession() {
      try {
        const response = await fetch("/api/auth/session");
        const session = await response.json();

        if (session?.user) {
          setUser(session.user);
          setCustomerName(session.user.name || "");
        }
      } catch (error) {
        console.error("SESSION ERROR:", error);
      } finally {
        setCheckingSession(false);
      }
    }

    getSession();
  }, []);

  // Get restaurant cart items
  const restaurantItems = useMemo(() => {
    return cart.filter((item) => item.menuItem.business.id === businessId);
  }, [cart, businessId]);

  const restaurant = restaurantItems[0]?.menuItem.business;

  const allowDineIn = restaurant?.allowDineIn ?? false;
  const allowPickup = restaurant?.allowPickup ?? false;

  const orderType = businessId ? orderTypes[businessId] : undefined;

  useEffect(() => {
    if (!businessId || !restaurant) return;

    let defaultType: OrderType | undefined;

    if (allowDineIn && !allowPickup) {
      defaultType = "DINE_IN";
    } else if (!allowDineIn && allowPickup) {
      defaultType = "PICKUP";
    }

    if (defaultType && orderType !== defaultType) {
      setOrderType(businessId, defaultType);
    }
  }, [
    businessId,
    restaurant,
    allowDineIn,
    allowPickup,
    orderType,
    setOrderType,
  ]);

  // Calculate totals
  const totalItems = restaurantItems.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  const totalPrice = restaurantItems.reduce(
    (total, item) => total + Number(item.menuItem.price) * item.quantity,
    0,
  );

  // Place order
  async function handleCheckout() {
    try {
      setError("");

      if (!user) {
        router.push("/login");
        return;
      }

      if (!businessId || restaurantItems.length === 0) {
        throw new Error("No items found for this restaurant.");
      }

      if (!orderType) {
        throw new Error("Please select an order type.");
      }

      if (!customerName.trim()) {
        throw new Error("Please enter your name.");
      }

      if (!user.email) {
        throw new Error("Your account email is not available.");
      }

      if (restaurantItems.some((item) => !item.menuItem.isAvailable)) {
        throw new Error("Some items are currently unavailable.");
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
          customerName: customerName.trim(),
          customerEmail: user.email,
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

  // Loading
  if (loading || checkingSession) {
    return <div className="py-20 text-center">Loading checkout...</div>;
  }

  // Empty cart
  if (!businessId || restaurantItems.length === 0) {
    return (
      <div className="py-20 text-center">
        <h1 className="text-2xl font-bold">No items found</h1>

        <p className="mt-2 text-gray-500">Please return to your cart.</p>

        <button
          onClick={() => router.push("/cart")}
          className="mt-5 rounded-xl bg-[#292D23] px-6 py-3 text-white"
        >
          Back to Cart
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="mb-2 text-3xl font-bold">Checkout</h1>

      <p className="mb-8 text-gray-500">
        Complete your order from {restaurant.name}
      </p>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        {/* CUSTOMER INFORMATION */}
        <div className="rounded-xl border p-6">
          <h2 className="mb-5 text-xl font-bold">Customer Information</h2>

          {user ? (
            <>
              {/* Logged-in customer */}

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
                <label className="mb-2 block font-medium">Email Address</label>

                <input
                  type="email"
                  value={user.email || ""}
                  disabled
                  className="w-full rounded-lg border bg-gray-50 p-3 text-gray-500"
                />
              </div>

              <p className="text-xs text-green-600">
                ✓ Logged in successfully. Your account email will be used for
                this order.
              </p>
            </>
          ) : (
            <>
              {/* Guest customer */}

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

              <div className="rounded-lg bg-yellow-50 p-3 text-sm text-yellow-800">
                You are checking out as a guest. Please log in to save your cart
                and complete your order.
              </div>
            </>
          )}

          {/* ORDER TYPE */}
          <div className="mt-5 rounded-xl bg-[#788653]/10 p-4">
            <p className="font-semibold">How would you like to order?</p>

            {allowDineIn && allowPickup ? (
              <div className="mt-4 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      setError("");
                      await setOrderType(businessId, "DINE_IN");
                    } catch (error) {
                      setError(
                        error instanceof Error
                          ? error.message
                          : "Failed to save order type",
                      );
                    }
                  }}
                  className={`rounded-xl border-2 p-4 transition ${
                    orderType === "DINE_IN"
                      ? "border-[#788653] bg-[#788653]/10"
                      : "border-gray-200 bg-white"
                  }`}
                >
                  <p className="mt-2 font-bold">Dine In</p>

                  <p className="mt-1 text-xs text-gray-500">
                    Eat at restaurant
                  </p>
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    try {
                      setError("");
                      await setOrderType(businessId, "PICKUP");
                    } catch (error) {
                      setError(
                        error instanceof Error
                          ? error.message
                          : "Failed to save order type",
                      );
                    }
                  }}
                  className={`rounded-xl border-2 p-4 transition ${
                    orderType === "PICKUP"
                      ? "border-[#788653] bg-[#788653]/10"
                      : "border-gray-200 bg-white"
                  }`}
                >
                  <p className="mt-2 font-bold">Pickup</p>

                  <p className="mt-1 text-xs text-gray-500">
                    Collect your food
                  </p>
                </button>
              </div>
            ) : (
              <div className="mt-3 flex items-center gap-3">
                <span className="text-3xl">{allowDineIn ? "🍽️" : "🛍️"}</span>

                <div>
                  <p className="font-bold">
                    {allowDineIn
                      ? "Dine In"
                      : allowPickup
                        ? "Pickup"
                        : "Currently unavailable"}
                  </p>

                  <p className="text-sm text-gray-500">
                    {allowDineIn
                      ? "Enjoy your meal at the restaurant."
                      : allowPickup
                        ? "Collect your order from the restaurant."
                        : "This restaurant is not accepting orders."}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* PAYMENT */}
          <div className="mt-4 rounded-xl bg-gray-50 p-4">
            <p className="font-semibold">Payment Method</p>

            <p className="mt-2 text-sm text-gray-500">
              💵 Cash payment at the restaurant when you arrive.
            </p>

            <p className="mt-2 text-xs text-gray-400">
              No online payment required.
            </p>
          </div>
        </div>

        {/* ORDER SUMMARY */}
        <div className="rounded-xl border p-6">
          <h2 className="mb-5 text-xl font-bold">Order Summary</h2>

          <div className="mb-5">
            <p className="text-sm text-gray-500">Restaurant</p>

            <p className="text-lg font-bold">{restaurant.name}</p>
          </div>

          {/* FOOD ITEMS */}
          <div className="space-y-4">
            {restaurantItems.map((item) => (
              <div
                key={item.id}
                className="flex justify-between gap-3 border-b pb-3"
              >
                <div>
                  <p className="font-medium">{item.menuItem.name}</p>

                  <p className="text-sm text-gray-500">
                    Rs. {Number(item.menuItem.price).toFixed(2)}
                    {" × "}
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

          {/* TOTALS */}
          <div className="mt-5 space-y-3 border-t pt-5">
            <div className="flex justify-between">
              <span>Total Items</span>
              <span>{totalItems}</span>
            </div>

            <div className="flex justify-between">
              <span>Order Type</span>

              <span className="font-semibold">
                {orderType === "DINE_IN"
                  ? "Dine In"
                  : orderType === "PICKUP"
                    ? "Pickup"
                    : "Not selected"}
              </span>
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

          {error && <p className="mt-4 text-sm text-red-500">{error}</p>}

          {/* CONFIRM ORDER */}
          {!user ? (
            <button
              onClick={() => router.push("/login")}
              className="mt-6 w-full rounded-xl bg-[#788653] py-3 font-semibold text-white transition hover:bg-[#292D23]"
            >
              Login to Place Order
            </button>
          ) : (
            <button
              onClick={handleCheckout}
              disabled={
                placingOrder ||
                !customerName.trim() ||
                !user.email ||
                !orderType ||
                (!allowDineIn && !allowPickup) ||
                restaurantItems.some((item) => !item.menuItem.isAvailable)
              }
              className="mt-6 w-full rounded-xl bg-[#788653] py-3 font-semibold text-white transition hover:bg-[#292D23] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {placingOrder ? "Placing Order..." : "Confirm Order"}
            </button>
          )}

          <button
            onClick={() => router.push("/cart")}
            className="mt-4 w-full text-gray-500"
          >
            Back to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
