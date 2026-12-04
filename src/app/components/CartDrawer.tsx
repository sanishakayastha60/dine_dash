"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { X, Plus, Minus, Trash2, ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CardContext";

export default function CartDrawer() {
  const router = useRouter();

  const {
    cart,
    loading,
    totalItems,
    totalPrice,
    orderTypes,
    updateQuantity,
    removeFromCart,
  } = useCart();

  const [isOpen, setIsOpen] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  // Automatically open when an item is added successfully.
  useEffect(() => {
    const openCart = () => setIsOpen(true);

    window.addEventListener("cart:open", openCart);

    return () => {
      window.removeEventListener("cart:open", openCart);
    };
  }, []);

  // Group items by restaurant.
  const groupedItems = useMemo(() => {
    return cart.reduce<
      Record<
        string,
        {
          businessId: string;
          businessName: string;
          items: typeof cart;
        }
      >
    >((groups, item) => {
      const businessId = item.menuItem.business.id;

      if (!groups[businessId]) {
        groups[businessId] = {
          businessId,
          businessName: item.menuItem.business.name,
          items: [],
        };
      }

      groups[businessId].items.push(item);

      return groups;
    }, {});
  }, [cart]);

  const handleQuantity = async (menuItemId: string, quantity: number) => {
    try {
      setProcessingId(menuItemId);
      await updateQuantity(menuItemId, quantity);
    } catch (error) {
      alert(
        error instanceof Error ? error.message : "Unable to update quantity",
      );
    } finally {
      setProcessingId(null);
    }
  };

  const handleRemove = async (menuItemId: string) => {
    try {
      setProcessingId(menuItemId);
      await removeFromCart(menuItemId);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Unable to remove item");
    } finally {
      setProcessingId(null);
    }
  };

  const handleCheckout = () => {
    setIsOpen(false);
    router.push("/checkout");
  };

  return (
    <>
      {/* Minimal vertical cart tab */}
      <button
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label="Open shopping cart"
        aria-expanded={isOpen}
        className="fixed right-0 top-1/2 z-[100] -translate-y-1/2
        bg-[#788653] px-2 py-5 text-white shadow-lg
        transition-colors duration-300 hover:bg-[#91A36A]"
      >
        <span
          className="text-xs font-bold tracking-[0.2em]"
          style={{ writingMode: "vertical-rl" }}
        >
          CART {totalItems > 0 ? `(${totalItems})` : ""}
        </span>
      </button>

      {/* Overlay */}
      <div
        onClick={() => setIsOpen(false)}
        className={`fixed inset-0 z-[110] bg-black/40
        transition-opacity duration-300 ${
          isOpen
            ? "visible opacity-100"
            : "invisible pointer-events-none opacity-0"
        }`}
      />

      {/* Drawer */}
      <aside
        aria-label="Shopping cart"
        aria-hidden={!isOpen}
        className={`fixed right-0 top-0 z-[120] flex h-dvh
        w-full max-w-[430px] flex-col bg-white shadow-2xl
        transition-transform duration-500 ease-in-out
        ${isOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b px-6 py-5">
          <div>
            <h2 className="font-[var(--font-syne)] text-2xl font-bold text-[#292D23]">
              Your Cart
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {totalItems} items in your cart
            </p>
          </div>

          <button
            onClick={() => setIsOpen(false)}
            className="rounded-full p-2 transition hover:bg-gray-100"
            aria-label="Close cart"
          >
            <X size={22} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {loading ? (
            <p className="py-10 text-center text-gray-500">Loading cart...</p>
          ) : cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag size={55} className="mb-4 text-gray-300" />

              <h3 className="text-lg font-bold text-gray-800">
                Your cart is empty
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Add something delicious to get started!
              </p>

              <button
                onClick={() => setIsOpen(false)}
                className="mt-5 bg-[#788653] px-6 py-3 font-semibold text-white hover:bg-[#91A36A]"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <div className="space-y-7">
              {Object.values(groupedItems).map((group) => {
                const orderType = orderTypes[group.businessId];

                const subtotal = group.items.reduce(
                  (total, item) =>
                    total + Number(item.menuItem.price) * item.quantity,
                  0,
                );

                return (
                  <section
                    key={group.businessId}
                    className="border-b pb-6 last:border-0"
                  >
                    {/* Restaurant */}
                    <div className="mb-4">
                      <h3 className="text-lg font-bold text-[#292D23]">
                        {group.businessName}
                      </h3>

                      <span className="mt-2 inline-block bg-[#F0F2E9] px-3 py-1 text-xs font-semibold text-[#788653]">
                        {orderType === "DINE_IN" ? "🍽️ Dine In" : "🛍️ Pickup"}
                      </span>
                    </div>

                    {/* Restaurant Items */}
                    <div className="space-y-4">
                      {group.items.map((item) => {
                        const busy = processingId === item.menuItemId;

                        return (
                          <div key={item.id} className="flex gap-3">
                            <img
                              src={item.menuItem.imageUrl || "/bg.jfif"}
                              alt={item.menuItem.name}
                              className="h-20 w-20 shrink-0 rounded-lg object-cover"
                            />

                            <div className="flex min-w-0 flex-1 flex-col justify-between">
                              <div className="flex justify-between gap-2">
                                <div>
                                  <h4 className="text-sm font-bold text-gray-800">
                                    {item.menuItem.name}
                                  </h4>

                                  <p className="mt-1 text-sm text-[#788653]">
                                    Rs. {Number(item.menuItem.price).toFixed(2)}
                                  </p>
                                </div>

                                <button
                                  disabled={busy}
                                  onClick={() => handleRemove(item.menuItemId)}
                                  className="h-fit text-gray-400 hover:text-red-500 disabled:opacity-40"
                                  aria-label={`Remove ${item.menuItem.name}`}
                                >
                                  <Trash2 size={17} />
                                </button>
                              </div>

                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <button
                                    disabled={busy}
                                    onClick={() =>
                                      handleQuantity(
                                        item.menuItemId,
                                        item.quantity - 1,
                                      )
                                    }
                                    className="rounded border p-1 hover:bg-gray-100 disabled:opacity-40"
                                    aria-label="Decrease quantity"
                                  >
                                    <Minus size={14} />
                                  </button>

                                  <span className="min-w-4 text-center text-sm font-bold">
                                    {item.quantity}
                                  </span>

                                  <button
                                    disabled={busy || item.quantity >= 99}
                                    onClick={() =>
                                      handleQuantity(
                                        item.menuItemId,
                                        item.quantity + 1,
                                      )
                                    }
                                    className="rounded border p-1 hover:bg-gray-100 disabled:opacity-40"
                                    aria-label="Increase quantity"
                                  >
                                    <Plus size={14} />
                                  </button>
                                </div>

                                <span className="text-sm font-bold text-gray-800">
                                  Rs.{" "}
                                  {(
                                    Number(item.menuItem.price) * item.quantity
                                  ).toFixed(2)}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-4 flex justify-between border-t pt-3 text-sm">
                      <span className="text-gray-500">Restaurant Subtotal</span>

                      <span className="font-bold">
                        Rs. {subtotal.toFixed(2)}
                      </span>
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="border-t bg-white px-6 py-5 shadow-[0_-5px_20px_rgba(0,0,0,0.04)]">
            <div className="mb-2 flex justify-between text-sm text-gray-500">
              <span>Total Items</span>
              <span>{totalItems}</span>
            </div>

            <div className="mb-5 flex justify-between text-lg font-extrabold text-[#292D23]">
              <span>Grand Total</span>
              <span>Rs. {Number(totalPrice).toFixed(2)}</span>
            </div>

            <button
              onClick={handleCheckout}
              disabled={loading || !!processingId}
              className="w-full bg-[#292D23] py-4 text-sm font-bold tracking-widest text-white transition hover:bg-[#788653] disabled:cursor-not-allowed disabled:opacity-50"
            >
              PROCEED TO CHECKOUT
            </button>

            <button
              onClick={() => setIsOpen(false)}
              className="mt-3 w-full py-2 text-sm font-semibold text-gray-500 hover:text-[#788653]"
            >
              Continue Shopping
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
