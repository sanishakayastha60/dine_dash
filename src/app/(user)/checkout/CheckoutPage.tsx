"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCart, type OrderType } from "@/context/CartContext";
import {
  ShoppingBag,
  Store,
  UserRound,
  Mail,
  Phone,
  Utensils,
  Package,
  CreditCard,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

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
    <div className="min-h-screen bg-[#FAFAF8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        {/* PAGE HEADER */}
        <div className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-semibold text-[#292D23] tracking-tight">
            Complete Your Order
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* LEFT SECTION */}
          <div className="lg:col-span-3 space-y-6">
            {/* CUSTOMER INFORMATION */}
            <div className="bg-white border border-[#E8E9E3] p-5 sm:p-7 shadow-sm">
              <div className="flex items-center gap-3 mb-7">
                <div className="w-11 h-11 bg-[#EDF0E6] flex items-center justify-center">
                  <UserRound size={21} className="text-[#788653]" />
                </div>

                <div>
                  <h2 className="text-xl font-semibold text-[#292D23]">
                    Customer Information
                  </h2>
                </div>
              </div>

              <div className="mb-5">
                <label className="block text-sm font-medium text-[#292D23] mb-2">
                  Full Name
                </label>

                <div className="relative">
                  <UserRound
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full border border-[#E5E7DF] bg-[#FAFAF8] pl-11 pr-4 py-3 text-sm text-[#292D23] outline-none focus:border-[#788653] transition"
                  />
                </div>
              </div>

              {user ? (
                <div className="mb-5">
                  <label className="block text-sm font-medium text-[#292D23] mb-2">
                    Email Address
                  </label>

                  <div className="relative">
                    <Mail
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type="email"
                      value={user.email || ""}
                      disabled
                      className="w-full border border-[#E5E7DF] bg-gray-100 pl-11 pr-4 py-3 text-sm text-gray-500 outline-none"
                    />
                  </div>

                  <p className="flex items-center gap-1.5 text-xs text-[#788653] mt-3">
                    <CheckCircle2 size={14} />
                    Logged in successfully. Your account email will be used.
                  </p>
                </div>
              ) : (
                <div className="mb-5">
                  <label className="block text-sm font-medium text-[#292D23] mb-2">
                    Phone Number
                  </label>

                  <div className="relative">
                    <Phone
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="Enter your phone number"
                      className="w-full border border-[#E5E7DF] bg-[#FAFAF8] pl-11 pr-4 py-3 text-sm outline-none focus:border-[#788653] transition"
                    />
                  </div>

                  <div className="mt-4 bg-[#F4F5EF] p-4 text-sm text-gray-600">
                    You are checking out as a guest. Please log in to save your
                    cart and complete your order.
                  </div>
                </div>
              )}
            </div>
            {/* ORDER TYPE */}
            <div className="bg-white border border-[#E8E9E3] p-5 sm:p-7 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-11 h-11 bg-[#EDF0E6] flex items-center justify-center">
                  <Store size={21} className="text-[#788653]" />
                </div>

                <div>
                  <h2 className="text-xl font-semibold text-[#292D23]">
                    Order Preference
                  </h2>
                </div>
              </div>

              {allowDineIn && allowPickup ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* DINE IN */}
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
                    className={`relative border p-5 text-left transition duration-200 ${
                      orderType === "DINE_IN"
                        ? "border-[#788653] bg-[#F4F5EF]"
                        : "border-[#E5E7DF] bg-white hover:border-[#788653]"
                    }`}
                  >
                    {orderType === "DINE_IN" && (
                      <CheckCircle2
                        size={19}
                        className="absolute top-4 right-4 text-[#788653]"
                      />
                    )}

                    <Utensils size={27} className="text-[#788653]" />

                    <h3 className="font-semibold text-[#292D23] mt-4">
                      Dine In
                    </h3>

                    <p className="text-xs text-gray-500 mt-1">
                      Enjoy your meal at the restaurant.
                    </p>

                    <span className="inline-block mt-4 text-xs font-medium text-[#788653]">
                      {orderType === "DINE_IN" ? "Selected" : "Choose Dine In"}
                    </span>
                  </button>

                  {/* PICKUP */}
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
                    className={`relative border p-5 text-left transition duration-200 ${
                      orderType === "PICKUP"
                        ? "border-[#788653] bg-[#F4F5EF]"
                        : "border-[#E5E7DF] bg-white hover:border-[#788653]"
                    }`}
                  >
                    {orderType === "PICKUP" && (
                      <CheckCircle2
                        size={19}
                        className="absolute top-4 right-4 text-[#788653]"
                      />
                    )}

                    <Package size={27} className="text-[#788653]" />

                    <h3 className="font-semibold text-[#292D23] mt-4">
                      Pickup
                    </h3>

                    <p className="text-xs text-gray-500 mt-1">
                      Collect your food from the restaurant.
                    </p>

                    <span className="inline-block mt-4 text-xs font-medium text-[#788653]">
                      {orderType === "PICKUP" ? "Selected" : "Choose Pickup"}
                    </span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-4 bg-[#F4F5EF] p-5">
                  <div className="w-12 h-12 bg-white flex items-center justify-center">
                    {allowDineIn ? (
                      <Utensils className="text-[#788653]" />
                    ) : (
                      <Package className="text-[#788653]" />
                    )}
                  </div>

                  <div>
                    <p className="font-semibold text-[#292D23]">
                      {allowDineIn
                        ? "Dine In"
                        : allowPickup
                          ? "Pickup"
                          : "Currently unavailable"}
                    </p>

                    <p className="text-xs text-gray-500 mt-1">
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

            {/* PAYMENT METHOD */}
            <div className="bg-white border border-[#E8E9E3] p-5 sm:p-7 shadow-sm">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-11 h-11 bg-[#EDF0E6] flex items-center justify-center">
                  <CreditCard size={21} className="text-[#788653]" />
                </div>

                <div>
                  <h2 className="text-xl font-semibold text-[#292D23]">
                    Payment Method
                  </h2>
                  <p className="text-xs text-gray-500 mt-1">
                    Simple and convenient payment
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 border border-[#E5E7DF] p-4 bg-[#FAFAF8]">
                <div className="w-11 h-11 bg-[#EDF0E6] flex items-center justify-center">
                  <CreditCard size={21} className="text-[#788653]" />
                </div>

                <div className="flex-1">
                  <p className="font-semibold text-sm text-[#292D23]">
                    Cash at Restaurant
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Pay when you arrive or collect your order.
                  </p>
                </div>

                <CheckCircle2 className="text-[#788653]" size={20} />
              </div>

              <p className="flex items-center gap-2 text-xs text-gray-400 mt-4">
                <ShieldCheck size={15} />
                No online payment required.
              </p>
            </div>
          </div>

          {/* RIGHT SECTION: ORDER SUMMARY */}
          <div className="lg:col-span-2">
            <div className="sticky top-28 bg-white border border-[#E8E9E3] shadow-sm p-5 sm:p-7">
              {/* SUMMARY HEADER */}
              <div className="flex items-center gap-3 mb-7">
                <div className="w-11 h-11 bg-[#EDF0E6] flex items-center justify-center">
                  <ShoppingBag size={21} className="text-[#788653]" />
                </div>

                <div>
                  <h2 className="text-xl font-semibold text-[#292D23]">
                    Order Summary
                  </h2>
                  <p className="text-xs text-gray-500 mt-1">
                    Review your order
                  </p>
                </div>
              </div>

              {/* RESTAURANT */}
              <div className="bg-[#F4F5EF] p-4 mb-6">
                <p className="text-xs uppercase tracking-wide text-gray-500 mb-2">
                  Ordering From
                </p>

                <div className="flex items-center gap-2">
                  <Store size={18} className="text-[#788653]" />
                  <h3 className="font-semibold text-[#292D23]">
                    {restaurant.name}
                  </h3>
                </div>
              </div>

              {/* FOOD ITEMS */}
              <div className="space-y-5">
                {restaurantItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-3 border-b border-[#EEEEEA] pb-5"
                  >
                    <div className="w-16 h-16 shrink-0 bg-[#F5F5F2] overflow-hidden">
                      <img
                        src={item.menuItem.imageUrl || "/bg.jfif"}
                        alt={item.menuItem.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-[#292D23]">
                        {item.menuItem.name}
                      </p>

                      <p className="text-xs text-gray-500 mt-1">
                        Rs. {Number(item.menuItem.price).toFixed(2)}
                        {" × "}
                        {item.quantity}
                      </p>

                      {!item.menuItem.isAvailable && (
                        <p className="text-xs text-red-500 mt-1">
                          Currently unavailable
                        </p>
                      )}
                    </div>

                    <p className="font-semibold text-sm text-[#292D23] whitespace-nowrap">
                      Rs.{" "}
                      {(Number(item.menuItem.price) * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>

              {/* TOTALS */}
              <div className="space-y-4 mt-6 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Total Items</span>
                  <span className="font-medium text-[#292D23]">
                    {totalItems}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-500">Order Type</span>
                  <span className="font-medium text-[#292D23]">
                    {orderType === "DINE_IN"
                      ? "Dine In"
                      : orderType === "PICKUP"
                        ? "Pickup"
                        : "Not selected"}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-500">Payment</span>
                  <span className="font-medium text-[#292D23]">Cash</span>
                </div>
              </div>

              <div className="border-t border-dashed border-[#DADDD1] my-6" />

              {/* GRAND TOTAL */}
              <div className="flex justify-between items-center">
                <span className="font-semibold text-[#292D23]">
                  Grand Total
                </span>

                <span className="text-2xl font-bold text-[#788653]">
                  Rs. {totalPrice.toFixed(2)}
                </span>
              </div>

              {/* ERROR */}
              {error && (
                <div className="mt-5 flex gap-2 items-start bg-red-50 border border-red-100 p-3 text-sm text-red-600">
                  <AlertCircle size={17} className="shrink-0 mt-0.5" />
                  {error}
                </div>
              )}

              {/* CONFIRM ORDER */}
              {!user ? (
                <button
                  onClick={() => router.push("/login")}
                  className="mt-7 w-full flex items-center justify-center gap-2 bg-[#788653] text-white py-4 font-medium hover:bg-[#657346] transition"
                >
                  Login to Place Order
                  <ArrowRight size={18} />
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
                  className="mt-7 w-full flex items-center justify-center gap-2 bg-[#788653] text-white py-4 font-medium hover:bg-[#657346] transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {placingOrder ? "Placing Your Order..." : <>Confirm Order</>}
                </button>
              )}

              <button
                onClick={() => router.push("/cart")}
                className="mt-4 w-full flex items-center justify-center gap-2 text-sm text-gray-500 hover:text-[#788653] transition"
              >
                Back to Cart
              </button>

              <p className="text-center text-xs text-gray-400 mt-6 leading-relaxed">
                Your order will be placed directly with {restaurant.name}. Thank
                you for choosing DineDash!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // return (
  //   <div className="mx-auto max-w-5xl px-4 py-10">
  //     <h1 className="mb-2 text-3xl font-bold">Checkout</h1>

  //     <p className="mb-8 text-gray-500">
  //       Complete your order from {restaurant.name}
  //     </p>

  //     <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
  //       {/* CUSTOMER INFORMATION */}
  //       <div className="rounded-xl border p-6">
  //         <h2 className="mb-5 text-xl font-bold">Customer Information</h2>

  //         {user ? (
  //           <>
  //             {/* Logged-in customer */}

  //             <div className="mb-4">
  //               <label className="mb-2 block font-medium">Full Name</label>

  //               <input
  //                 type="text"
  //                 value={customerName}
  //                 onChange={(e) => setCustomerName(e.target.value)}
  //                 placeholder="Enter your name"
  //                 className="w-full rounded-lg border p-3"
  //               />
  //             </div>

  //             <div className="mb-4">
  //               <label className="mb-2 block font-medium">Email Address</label>

  //               <input
  //                 type="email"
  //                 value={user.email || ""}
  //                 disabled
  //                 className="w-full rounded-lg border bg-gray-50 p-3 text-gray-500"
  //               />
  //             </div>

  //             <p className="text-xs text-green-600">
  //               ✓ Logged in successfully. Your account email will be used for
  //               this order.
  //             </p>
  //           </>
  //         ) : (
  //           <>
  //             {/* Guest customer */}

  //             <div className="mb-4">
  //               <label className="mb-2 block font-medium">Full Name</label>

  //               <input
  //                 type="text"
  //                 value={customerName}
  //                 onChange={(e) => setCustomerName(e.target.value)}
  //                 placeholder="Enter your name"
  //                 className="w-full rounded-lg border p-3"
  //               />
  //             </div>

  //             <div className="mb-4">
  //               <label className="mb-2 block font-medium">Phone Number</label>

  //               <input
  //                 type="tel"
  //                 value={customerPhone}
  //                 onChange={(e) => setCustomerPhone(e.target.value)}
  //                 placeholder="Enter your phone number"
  //                 className="w-full rounded-lg border p-3"
  //               />
  //             </div>

  //             <div className="rounded-lg bg-yellow-50 p-3 text-sm text-yellow-800">
  //               You are checking out as a guest. Please log in to save your cart
  //               and complete your order.
  //             </div>
  //           </>
  //         )}

  //         {/* ORDER TYPE */}
  //         <div className="mt-5 rounded-xl bg-[#788653]/10 p-4">
  //           <p className="font-semibold">How would you like to order?</p>

  //           {allowDineIn && allowPickup ? (
  //             <div className="mt-4 grid grid-cols-2 gap-3">
  //               <button
  //                 type="button"
  //                 onClick={async () => {
  //                   try {
  //                     setError("");
  //                     await setOrderType(businessId, "DINE_IN");
  //                   } catch (error) {
  //                     setError(
  //                       error instanceof Error
  //                         ? error.message
  //                         : "Failed to save order type",
  //                     );
  //                   }
  //                 }}
  //                 className={`rounded-xl border-2 p-4 transition ${
  //                   orderType === "DINE_IN"
  //                     ? "border-[#788653] bg-[#788653]/10"
  //                     : "border-gray-200 bg-white"
  //                 }`}
  //               >
  //                 <p className="mt-2 font-bold">Dine In</p>

  //                 <p className="mt-1 text-xs text-gray-500">
  //                   Eat at restaurant
  //                 </p>
  //               </button>

  //               <button
  //                 type="button"
  //                 onClick={async () => {
  //                   try {
  //                     setError("");
  //                     await setOrderType(businessId, "PICKUP");
  //                   } catch (error) {
  //                     setError(
  //                       error instanceof Error
  //                         ? error.message
  //                         : "Failed to save order type",
  //                     );
  //                   }
  //                 }}
  //                 className={`rounded-xl border-2 p-4 transition ${
  //                   orderType === "PICKUP"
  //                     ? "border-[#788653] bg-[#788653]/10"
  //                     : "border-gray-200 bg-white"
  //                 }`}
  //               >
  //                 <p className="mt-2 font-bold">Pickup</p>

  //                 <p className="mt-1 text-xs text-gray-500">
  //                   Collect your food
  //                 </p>
  //               </button>
  //             </div>
  //           ) : (
  //             <div className="mt-3 flex items-center gap-3">
  //               <span className="text-3xl">{allowDineIn ? "🍽️" : "🛍️"}</span>

  //               <div>
  //                 <p className="font-bold">
  //                   {allowDineIn
  //                     ? "Dine In"
  //                     : allowPickup
  //                       ? "Pickup"
  //                       : "Currently unavailable"}
  //                 </p>

  //                 <p className="text-sm text-gray-500">
  //                   {allowDineIn
  //                     ? "Enjoy your meal at the restaurant."
  //                     : allowPickup
  //                       ? "Collect your order from the restaurant."
  //                       : "This restaurant is not accepting orders."}
  //                 </p>
  //               </div>
  //             </div>
  //           )}
  //         </div>

  //         {/* PAYMENT */}
  //         <div className="mt-4 rounded-xl bg-gray-50 p-4">
  //           <p className="font-semibold">Payment Method</p>

  //           <p className="mt-2 text-sm text-gray-500">
  //             💵 Cash payment at the restaurant when you arrive.
  //           </p>

  //           <p className="mt-2 text-xs text-gray-400">
  //             No online payment required.
  //           </p>
  //         </div>
  //       </div>

  //       {/* ORDER SUMMARY */}
  //       <div className="rounded-xl border p-6">
  //         <h2 className="mb-5 text-xl font-bold">Order Summary</h2>

  //         <div className="mb-5">
  //           <p className="text-sm text-gray-500">Restaurant</p>

  //           <p className="text-lg font-bold">{restaurant.name}</p>
  //         </div>

  //         {/* FOOD ITEMS */}
  //         <div className="space-y-4">
  //           {restaurantItems.map((item) => (
  //             <div
  //               key={item.id}
  //               className="flex justify-between gap-3 border-b pb-3"
  //             >
  //               <div>
  //                 <p className="font-medium">{item.menuItem.name}</p>

  //                 <p className="text-sm text-gray-500">
  //                   Rs. {Number(item.menuItem.price).toFixed(2)}
  //                   {" × "}
  //                   {item.quantity}
  //                 </p>

  //                 {!item.menuItem.isAvailable && (
  //                   <p className="text-sm text-red-500">
  //                     Currently unavailable
  //                   </p>
  //                 )}
  //               </div>

  //               <p className="font-semibold">
  //                 Rs. {(Number(item.menuItem.price) * item.quantity).toFixed(2)}
  //               </p>
  //             </div>
  //           ))}
  //         </div>

  //         {/* TOTALS */}
  //         <div className="mt-5 space-y-3 border-t pt-5">
  //           <div className="flex justify-between">
  //             <span>Total Items</span>
  //             <span>{totalItems}</span>
  //           </div>

  //           <div className="flex justify-between">
  //             <span>Order Type</span>

  //             <span className="font-semibold">
  //               {orderType === "DINE_IN"
  //                 ? "Dine In"
  //                 : orderType === "PICKUP"
  //                   ? "Pickup"
  //                   : "Not selected"}
  //             </span>
  //           </div>

  //           <div className="flex justify-between">
  //             <span>Subtotal</span>

  //             <span>Rs. {totalPrice.toFixed(2)}</span>
  //           </div>

  //           <div className="flex justify-between">
  //             <span>Payment</span>
  //             <span>Cash</span>
  //           </div>

  //           <hr />

  //           <div className="flex justify-between text-xl font-bold">
  //             <span>Grand Total</span>

  //             <span>Rs. {totalPrice.toFixed(2)}</span>
  //           </div>
  //         </div>

  //         {error && <p className="mt-4 text-sm text-red-500">{error}</p>}

  //         {/* CONFIRM ORDER */}
  //         {!user ? (
  //           <button
  //             onClick={() => router.push("/login")}
  //             className="mt-6 w-full rounded-xl bg-[#788653] py-3 font-semibold text-white transition hover:bg-[#292D23]"
  //           >
  //             Login to Place Order
  //           </button>
  //         ) : (
  //           <button
  //             onClick={handleCheckout}
  //             disabled={
  //               placingOrder ||
  //               !customerName.trim() ||
  //               !user.email ||
  //               !orderType ||
  //               (!allowDineIn && !allowPickup) ||
  //               restaurantItems.some((item) => !item.menuItem.isAvailable)
  //             }
  //             className="mt-6 w-full rounded-xl bg-[#788653] py-3 font-semibold text-white transition hover:bg-[#292D23] disabled:cursor-not-allowed disabled:opacity-50"
  //           >
  //             {placingOrder ? "Placing Order..." : "Confirm Order"}
  //           </button>
  //         )}

  //         <button
  //           onClick={() => router.push("/cart")}
  //           className="mt-4 w-full text-gray-500"
  //         >
  //           Back to Cart
  //         </button>
  //       </div>
  //     </div>
  //   </div>
  // );
}
