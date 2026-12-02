"use client";

import { useCart } from "@/context/CardContext";
import Link from "next/link";
import Image from "next/image";

export default function CartPage() {
  const {
    cart,
    businesses,
    loading,
    orderTypes,
    updateQuantity,
    removeFromCart,
    totalItems,
    totalPrice,
  } = useCart();

  if (loading) {
    return <div className="text-center py-20">Loading your cart...</div>;
  }

  if (cart.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <div className="text-6xl mb-4">🛒</div>

        <h1 className="text-2xl font-bold">Your cart is empty</h1>

        <p className="text-gray-500 mt-2">
          Looks like you haven't added anything yet.
        </p>

        <Link
          href="/"
          className="mt-6 bg-red-500 text-white px-6 py-3 rounded-xl hover:bg-red-600"
        >
          Explore Food
        </Link>
      </div>
    );
  }

  // Group items by restaurant
  const groupedCart = cart.reduce(
    (groups, item) => {
      const businessId = item.menuItem.business.id;

      if (!groups[businessId]) {
        groups[businessId] = [];
      }

      groups[businessId].push(item);

      return groups;
    },
    {} as Record<string, typeof cart>,
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-2">Your Shopping Cart</h1>

      <p className="text-gray-500 mb-8">{totalItems} items in your cart</p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-6">
          {Object.entries(groupedCart).map(([businessId, items]) => {
            const restaurant = items[0].menuItem.business;
            const restaurantTotal = items.reduce(
              (total, item) =>
                total + Number(item.menuItem.price) * item.quantity,
              0,
            );
            const restaurantItems = items.reduce(
              (total, item) => total + item.quantity,
              0,
            );

            const orderType = orderTypes[businessId];

            const hasUnavailableItems = items.some(
              (item) => !item.menuItem.isAvailable,
            );

            return (
              <div
                key={businessId}
                className="border rounded-xl p-5 bg-white shadow-sm"
              >
                {/* Restaurant Header */}
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-5">
                  <div>
                    <h2 className="text-xl font-bold">{restaurant.name}</h2>

                    <p className="text-sm text-gray-500">
                      {restaurantItems} items
                    </p>
                  </div>

                  <div className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm font-semibold w-fit">
                    {orderType === "DINE_IN"
                      ? "🍽️ Dine In"
                      : orderType === "PICKUP"
                        ? "🛍️ Pickup"
                        : "Order type not selected"}
                  </div>
                </div>

                {/* Food Items */}
                <div className="space-y-5">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col sm:flex-row gap-4 border-b pb-5 last:border-0 last:pb-0"
                    >
                      <div className="w-full sm:w-28 h-28 shrink-0">
                        <img
                          src={item.menuItem.imageUrl || "/bg.jfif"}
                          alt={item.menuItem.name}
                          className="w-full h-full object-cover rounded-lg"
                        />
                      </div>

                      <div className="flex-1">
                        <h3 className="font-bold text-lg">
                          {item.menuItem.name}
                        </h3>

                        <p className="text-gray-500 text-sm mt-1">
                          {item.menuItem.description}
                        </p>

                        <p className="font-semibold mt-2">
                          Rs. {item.menuItem.price.toString()}
                        </p>

                        {!item.menuItem.isAvailable && (
                          <p className="text-red-500 text-sm mt-1">
                            Currently unavailable
                          </p>
                        )}

                        {/* Quantity Controls */}
                        <div className="flex items-center gap-4 mt-3">
                          <div className="flex items-center border rounded-lg">
                            <button
                              disabled={!item.menuItem.isAvailable}
                              onClick={() =>
                                updateQuantity(
                                  item.menuItemId,
                                  item.quantity - 1,
                                )
                              }
                              className="px-3 py-1 font-bold disabled:opacity-40"
                            >
                              −
                            </button>

                            <span className="px-3">{item.quantity}</span>

                            <button
                              disabled={
                                !item.menuItem.isAvailable ||
                                item.quantity >= 99
                              }
                              onClick={() =>
                                updateQuantity(
                                  item.menuItemId,
                                  item.quantity + 1,
                                )
                              }
                              className="px-3 py-1 font-bold disabled:opacity-40"
                            >
                              +
                            </button>
                          </div>

                          <button
                            onClick={() => removeFromCart(item.menuItemId)}
                            className="text-red-500 text-sm hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      </div>

                      <div className="font-bold text-right">
                        Rs.{" "}
                        {(Number(item.menuItem.price) * item.quantity).toFixed(
                          2,
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Restaurant Subtotal */}
                <div className="border-t mt-5 pt-4 space-y-3">
                  <div className="flex justify-between font-semibold">
                    <span>Restaurant subtotal</span>
                    <span>Rs. {restaurantTotal.toFixed(2)}</span>
                  </div>

                  {/* Individual Checkout */}
                  {hasUnavailableItems ? (
                    <button
                      disabled
                      className="w-full bg-gray-300 text-gray-600 py-3 rounded-xl cursor-not-allowed"
                    >
                      Remove unavailable items to continue
                    </button>
                  ) : !orderType ? (
                    <button
                      disabled
                      className="w-full bg-gray-300 text-gray-600 py-3 rounded-xl cursor-not-allowed"
                    >
                      Order type not selected
                    </button>
                  ) : (
                    <Link
                      href={`/checkout?businessId=${encodeURIComponent(
                        businessId,
                      )}`}
                      className="block text-center bg-red-500 text-white py-3 rounded-xl hover:bg-red-600 transition"
                    >
                      Checkout {restaurant.name}
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Overall Cart Summary */}
        <div>
          <div className="border rounded-xl p-6 sticky top-24 bg-white">
            <h2 className="text-xl font-bold mb-6">Cart Summary</h2>

            <div className="flex justify-between mb-3">
              <span className="text-gray-500">Total items</span>
              <span>{totalItems}</span>
            </div>

            <div className="flex justify-between mb-3">
              <span className="text-gray-500">Restaurants</span>
              <span>{Object.keys(groupedCart).length}</span>
            </div>

            <div className="flex justify-between mb-3">
              <span className="text-gray-500">Total subtotal</span>
              <span>Rs. {totalPrice.toFixed(2)}</span>
            </div>

            <div className="flex justify-between mb-3">
              <span className="text-gray-500">Payment</span>
              <span className="font-medium">Pay at restaurant</span>
            </div>

            <hr className="my-4" />

            <div className="flex justify-between font-bold text-lg">
              <span>Total</span>
              <span>Rs. {totalPrice.toFixed(2)}</span>
            </div>

            <p className="text-xs text-gray-500 mt-4">
              Each restaurant has a separate checkout. Your order will be
              confirmed individually.
            </p>

            <Link
              href="/"
              className="block text-center text-gray-500 mt-5 hover:underline"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
