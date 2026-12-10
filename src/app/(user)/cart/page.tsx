"use client";

import { useCart } from "@/context/CartContext";
import Link from "next/link";
import {
  ShoppingBag,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  Store,
  Utensils,
  Package,
  CheckCircle2,
} from "lucide-react";

export default function CartPage() {
  const {
    cart,
    loading,
    updateQuantity,
    removeFromCart,
    totalItems,
    totalPrice,
  } = useCart();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-[#FAFAF8]">
        <ShoppingBag className="w-10 h-10 text-[#788653] animate-pulse" />
        <p className="mt-4 text-sm text-gray-500">Loading your cart...</p>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-[70vh] bg-[#FAFAF8] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-24 h-24 mx-auto rounded-full bg-[#EDF0E6] flex items-center justify-center">
            <ShoppingBag className="w-11 h-11 text-[#788653]" />
          </div>

          <h1 className="text-3xl font-semibold text-[#292D23] mt-7">
            Your cart is empty
          </h1>

          <p className="text-gray-500 mt-3 leading-relaxed">
            Looks like you haven't added anything delicious yet. Explore our
            restaurants and find something you love.
          </p>

          <Link
            href="/"
            className="inline-flex items-center gap-2 mt-7 bg-[#788653] text-white px-7 py-3.5 hover:bg-[#657346] transition"
          >
            Explore Food
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    );
  }

  // Group cart items by restaurant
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
    <div className="min-h-screen bg-[#FAFAF8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        {/* Page Header */}
        <div className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-semibold text-[#292D23] tracking-tight">
            Your Shopping Cart
          </h1>
        </div>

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

              const hasUnavailableItems = items.some(
                (item) => !item.menuItem.isAvailable,
              );

              return (
                <div
                  key={businessId}
                  className="bg-white border border-[#E8E9E3] shadow-sm"
                >
                  {/* Restaurant Header */}
                  <div className="p-5 sm:p-6 border-b border-[#EEEEEA]">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 bg-[#EDF0E6] flex items-center justify-center">
                          <Store className="text-[#788653]" size={21} />
                        </div>

                        <div>
                          <h2 className="text-lg font-semibold text-[#292D23]">
                            {restaurant.name}
                          </h2>

                          <p className="text-sm text-gray-500 mt-0.5">
                            {restaurantItems} items in your order
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Food Items */}
                  <div className="p-5 sm:p-6 space-y-6">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col sm:flex-row gap-4 pb-6 border-b border-[#EEEEEA] last:border-0 last:pb-0"
                      >
                        {/* Food Image */}
                        <div className="w-full sm:w-28 h-28 shrink-0 overflow-hidden bg-[#F5F5F2]">
                          <img
                            src={item.menuItem.imageUrl || "/bg.jfif"}
                            alt={item.menuItem.name}
                            className="w-full h-full object-cover hover:scale-105 transition duration-500"
                          />
                        </div>

                        {/* Food Details */}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-[#292D23] text-lg">
                            {item.menuItem.name}
                          </h3>

                          <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                            {item.menuItem.description}
                          </p>

                          <p className="font-semibold text-[#788653] mt-2">
                            Rs. {Number(item.menuItem.price).toFixed(2)}
                          </p>

                          {!item.menuItem.isAvailable && (
                            <p className="text-red-500 text-xs mt-2">
                              Currently unavailable
                            </p>
                          )}

                          {/* Quantity Controls */}
                          <div className="flex flex-wrap items-center gap-4 mt-4">
                            <div className="flex items-center border border-[#E5E7DF]">
                              <button
                                disabled={!item.menuItem.isAvailable}
                                onClick={() =>
                                  updateQuantity(
                                    item.menuItemId,
                                    item.quantity - 1,
                                  )
                                }
                                className="p-2.5 hover:bg-[#F4F5EF] text-[#292D23] disabled:opacity-40 transition"
                              >
                                <Minus size={14} />
                              </button>

                              <span className="w-9 text-center text-sm font-medium text-[#292D23]">
                                {item.quantity}
                              </span>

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
                                className="p-2.5 hover:bg-[#F4F5EF] text-[#292D23] disabled:opacity-40 transition"
                              >
                                <Plus size={14} />
                              </button>
                            </div>

                            <button
                              onClick={() => removeFromCart(item.menuItemId)}
                              className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-red-500 transition"
                            >
                              <Trash2 size={14} />
                              Remove
                            </button>
                          </div>
                        </div>

                        {/* Item Total */}
                        <div className="sm:text-right">
                          <p className="font-semibold text-[#292D23]">
                            Rs.{" "}
                            {(
                              Number(item.menuItem.price) * item.quantity
                            ).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Restaurant Footer */}
                  <div className="bg-[#FAFAF8] border-t border-[#EEEEEA] p-5 sm:p-6">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-sm text-gray-500">
                        Restaurant Subtotal
                      </span>

                      <span className="font-semibold text-[#292D23]">
                        Rs. {restaurantTotal.toFixed(2)}
                      </span>
                    </div>

                    {hasUnavailableItems ? (
                      <button
                        disabled
                        className="w-full bg-gray-200 text-gray-500 py-3 text-sm font-medium cursor-not-allowed"
                      >
                        Remove unavailable items to continue
                      </button>
                    ) : (
                      <Link
                        href={`/checkout?businessId=${encodeURIComponent(businessId)}`}
                        className="group flex items-center justify-center gap-2 w-full bg-[#788653] text-white py-3.5 text-sm font-medium hover:bg-[#657346] transition"
                      >
                        Checkout {restaurant.name}
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Cart Summary */}
          <div>
            <div className="sticky top-28 bg-white border border-[#E8E9E3] p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-6">
                <ShoppingCart className="text-[#788653]" size={21} />

                <h2 className="text-xl font-semibold text-[#292D23]">
                  Order Summary
                </h2>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Total items</span>
                  <span className="font-medium text-[#292D23]">
                    {totalItems}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-500">Restaurants</span>
                  <span className="font-medium text-[#292D23]">
                    {Object.keys(groupedCart).length}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-500">Payment method</span>
                  <span className="font-medium text-[#292D23]">
                    Pay at restaurant
                  </span>
                </div>
              </div>

              <div className="border-t border-dashed border-[#DADDD1] my-6" />

              <div className="flex justify-between items-center">
                <span className="font-semibold text-[#292D23]">
                  Total Subtotal
                </span>

                <span className="text-xl font-bold text-[#788653]">
                  Rs. {totalPrice.toFixed(2)}
                </span>
              </div>

              <div className="flex items-start gap-2 mt-5 bg-[#F4F5EF] p-3">
                <CheckCircle2
                  size={17}
                  className="text-[#788653] shrink-0 mt-0.5"
                />

                <p className="text-xs text-gray-600 leading-relaxed">
                  Each restaurant has a separate checkout. Your order will be
                  confirmed individually.
                </p>
              </div>

              <Link
                href="/"
                className="flex items-center justify-center gap-2 mt-6 text-sm font-medium text-[#788653] hover:text-[#4C5B35] transition"
              >
                Continue Shopping
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
