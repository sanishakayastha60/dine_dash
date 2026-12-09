"use client";

import { useCart } from "@/context/CartContext";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { X, Plus, Minus, Trash2, ShoppingBag } from "lucide-react";

export default function CartDrawer() {
  const {
    cart,
    businesses,
    loading,
    isGuest,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    totalItems,
    totalPrice,
  } = useCart();

  const router = useRouter();

  const handleCheckout = (businessId: string) => {
    closeCart();

    if (isGuest) {
      router.push(
        `/login?callbackUrl=${encodeURIComponent(
          `/checkout?businessId=${businessId}`,
        )}`,
      );
      return;
    }

    router.push(`/checkout?businessId=${encodeURIComponent(businessId)}`);
  };

  return (
    <>
      {/* Overlay */}
      <div
        onClick={closeCart}
        className={`fixed inset-0 z-[90] bg-black/40 transition-opacity duration-300 ${
          isCartOpen ? "visible opacity-100" : "invisible opacity-0"
        }`}
      />

      {/* Drawer */}
      <aside
        className={`fixed right-0 top-0 z-[100] flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 ease-in-out ${
          isCartOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b p-5">
          <div>
            <h2 className="text-xl font-bold text-[#292D23]">Your Cart</h2>

            <p className="mt-1 text-sm text-gray-500">
              {totalItems} items in your cart
            </p>
          </div>

          <button
            onClick={closeCart}
            className="rounded-full bg-gray-100 p-2 hover:bg-gray-200"
          >
            <X size={20} />
          </button>
        </div>
        {isGuest && cart.length > 0 && (
          <div className="mx-5 mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4">
            <div className="flex gap-3">
              <span className="text-xl">⚠️</span>

              <div>
                <h3 className="font-bold text-amber-900">Shopping as Guest</h3>

                <p className="mt-1 text-sm text-amber-800">
                  Your cart is temporarily saved on this device. Please sign in
                  or create an account to keep your cart. Your cart may be lost
                  if you clear your browser data or use another device.
                </p>

                <button
                  onClick={() => {
                    closeCart();
                    router.push("/login");
                  }}
                  className="mt-3 font-bold text-sm text-[#788653] underline"
                >
                  Sign In Now
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-5">
          {loading ? (
            <p className="text-center text-gray-500">Loading cart...</p>
          ) : cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag size={55} className="text-gray-300" />

              <h3 className="mt-4 text-lg font-semibold">Your cart is empty</h3>

              <p className="mt-2 text-sm text-gray-500">
                Add delicious food to get started!
              </p>

              <button
                onClick={closeCart}
                className="mt-5 bg-[#292D23] px-6 py-3 text-sm font-semibold text-white hover:bg-[#788653]"
              >
                Explore Food
              </button>
            </div>
          ) : (
            <div className="space-y-7">
              {businesses.map((business) => {
                const businessItems = cart.filter(
                  (item) => item.menuItem.business.id === business.businessId,
                );

                if (!businessItems.length) return null;

                const subtotal = businessItems.reduce(
                  (total, item) =>
                    total + Number(item.menuItem.price) * item.quantity,
                  0,
                );

                return (
                  <div key={business.businessId} className="space-y-4">
                    {/* Restaurant heading */}
                    <div className="border-b pb-3">
                      <h3 className="font-bold text-[#292D23]">
                        {business.businessInfo.name}
                      </h3>

                      <p className="text-xs text-gray-500 mt-1">
                        {business.fulfillmentType === "DINE_IN"
                          ? "Dine In"
                          : business.fulfillmentType === "PICKUP"
                            ? "Pickup"
                            : "Order preference selected at checkout"}
                      </p>
                    </div>

                    {/* Restaurant items */}
                    {businessItems.map((item) => (
                      <div key={item.id} className="flex gap-4 border-b pb-4">
                        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                          {item.menuItem.imageUrl ? (
                            <Image
                              src={item.menuItem.imageUrl}
                              alt={item.menuItem.name}
                              fill
                              sizes="80px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-xs text-gray-400">
                              No image
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <h4 className="truncate font-semibold">
                            {item.menuItem.name}
                          </h4>

                          <p className="mt-2 font-bold text-[#788653]">
                            Rs. {Number(item.menuItem.price).toFixed(2)}
                          </p>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <button
                                onClick={() =>
                                  updateQuantity(
                                    item.menuItemId,
                                    item.quantity - 1,
                                  )
                                }
                                className="rounded border p-1 hover:bg-gray-100"
                              >
                                <Minus size={14} />
                              </button>

                              <span className="text-sm font-semibold">
                                {item.quantity}
                              </span>

                              <button
                                onClick={() =>
                                  updateQuantity(
                                    item.menuItemId,
                                    item.quantity + 1,
                                  )
                                }
                                className="rounded border p-1 hover:bg-gray-100"
                              >
                                <Plus size={14} />
                              </button>
                            </div>

                            <button
                              onClick={() => removeFromCart(item.menuItemId)}
                              className="text-red-500"
                            >
                              <Trash2 size={17} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}

                    {/* Restaurant subtotal */}
                    <div className="flex justify-between font-semibold">
                      <span>Subtotal</span>
                      <span>Rs. {subtotal.toFixed(2)}</span>
                    </div>

                    {/* Restaurant checkout */}
                    <button
                      onClick={() => handleCheckout(business.businessId)}
                      className="w-full bg-[#292D23] py-3 text-sm font-bold tracking-widest text-white transition hover:bg-[#788653]"
                    >
                      CHECKOUT {business.businessInfo.name.toUpperCase()}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Overall subtotal */}
        {!loading && cart.length > 0 && (
          <div className="border-t bg-white p-5">
            <div className="flex justify-between text-lg font-bold">
              <span>Cart Total</span>
              <span>Rs. {totalPrice.toFixed(2)}</span>
            </div>

            <p className="mt-2 text-xs text-gray-500">
              Checkout separately for each restaurant.
            </p>
          </div>
        )}
      </aside>
    </>
  );
}
