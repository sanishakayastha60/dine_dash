"use client";

import { useEffect, useMemo, useState } from "react";
import { getMenuItems } from "@/actions/MenuItemAction";

type MenuItem = {
  id: string;
  name: string;
  price: string | number;
  isAvailable: boolean;
  category?: {
    name: string;
  };
};

type Props = {
  onClose: () => void;
  onCreated: () => void;
};

export default function ManualOrderModal({ onClose, onCreated }: Props) {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [fulfillmentType, setFulfillmentType] = useState<"DINE_IN" | "PICKUP">(
    "PICKUP",
  );
  const [paymentStatus, setPaymentStatus] = useState<"PENDING" | "PAID">(
    "PENDING",
  );

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadMenu() {
      try {
        const result = await getMenuItems();

        if (!result.success) {
          throw new Error("Failed to load menu items.");
        }

        setMenuItems(
          (result.menuItems || []).filter((item: MenuItem) => item.isAvailable),
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load menu.");
      } finally {
        setLoading(false);
      }
    }

    loadMenu();
  }, []);

  const selectedItems = useMemo(
    () =>
      Object.entries(quantities)
        .filter(([, quantity]) => quantity > 0)
        .map(([id, quantity]) => ({
          menuItemId: id,
          quantity,
        })),
    [quantities],
  );

  const total = useMemo(() => {
    return selectedItems.reduce((sum, selected) => {
      const item = menuItems.find((menu) => menu.id === selected.menuItemId);

      return sum + Number(item?.price || 0) * selected.quantity;
    }, 0);
  }, [selectedItems, menuItems]);

  const updateQuantity = (id: string, change: number) => {
    setQuantities((prev) => {
      const next = (prev[id] || 0) + change;

      const updated = { ...prev };

      if (next <= 0) {
        delete updated[id];
      } else if (next <= 100) {
        updated[id] = next;
      }

      return updated;
    });
  };

  const formatPrice = (price: number) =>
    `Rs. ${price.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (selectedItems.length === 0) {
      setError("Please select at least one menu item.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch("/api/business/orders/manual", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail,
          fulfillmentType,
          paymentStatus,
          items: selectedItems,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create order.");
      }

      onCreated();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6">
      <div className="flex max-h-[95vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b p-5">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Create Manual Order
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Add an order for a walk-in customer.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3 py-2 text-xl text-gray-500 hover:bg-gray-100"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="space-y-6 overflow-y-auto p-5">
            {/* Customer Details */}
            <section>
              <h3 className="mb-3 font-semibold text-gray-900">
                Customer Information
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm text-gray-600">
                    Customer Name *
                  </label>

                  <input
                    required
                    minLength={2}
                    maxLength={80}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter customer name"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#788653]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm text-gray-600">
                    Phone Number *
                  </label>

                  <input
                    required
                    minLength={7}
                    maxLength={20}
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Enter phone number"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#788653]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-sm text-gray-600">
                    Email (Optional)
                  </label>

                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="Enter customer email"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#788653]"
                  />
                </div>
              </div>
            </section>

            {/* Fulfillment */}
            <section>
              <h3 className="mb-3 font-semibold text-gray-900">Order Type</h3>

              <div className="grid grid-cols-2 gap-3">
                {(["DINE_IN", "PICKUP"] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setFulfillmentType(type)}
                    className={`rounded-xl border p-4 font-semibold transition ${
                      fulfillmentType === type
                        ? "border-[#788653] bg-[#788653]/10 text-[#4C5B35]"
                        : "border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {type === "DINE_IN" ? "🍽️ Dine In" : "🛍️ Pickup"}
                  </button>
                ))}
              </div>
            </section>

            {/* Menu */}
            <section>
              <h3 className="mb-3 font-semibold text-gray-900">
                Select Menu Items
              </h3>

              {loading ? (
                <p className="py-8 text-center text-gray-500">
                  Loading menu...
                </p>
              ) : menuItems.length === 0 ? (
                <p className="rounded-lg bg-gray-50 p-5 text-center text-sm text-gray-500">
                  No available menu items found.
                </p>
              ) : (
                <div className="space-y-2">
                  {menuItems.map((item) => {
                    const quantity = quantities[item.id] || 0;

                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 rounded-xl border p-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-gray-800">
                            {item.name}
                          </p>

                          <p className="text-sm text-gray-500">
                            {formatPrice(Number(item.price))}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-3">
                          <button
                            type="button"
                            disabled={quantity === 0}
                            onClick={() => updateQuantity(item.id, -1)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border text-gray-600 hover:bg-gray-100 disabled:opacity-30"
                          >
                            −
                          </button>

                          <span className="w-5 text-center font-semibold">
                            {quantity}
                          </span>

                          <button
                            type="button"
                            disabled={quantity >= 100}
                            onClick={() => updateQuantity(item.id, 1)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#788653] text-white hover:bg-[#4C5B35] disabled:opacity-30"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Payment */}
            <section>
              <h3 className="mb-3 font-semibold text-gray-900">
                Payment Status
              </h3>

              <div className="grid grid-cols-2 gap-3">
                {(["PENDING", "PAID"] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setPaymentStatus(status)}
                    className={`rounded-lg border px-4 py-3 text-sm font-semibold ${
                      paymentStatus === status
                        ? "border-[#788653] bg-[#788653]/10 text-[#4C5B35]"
                        : "border-gray-200 text-gray-600"
                    }`}
                  >
                    {status === "PAID" ? "Paid" : "Payment Pending"}
                  </button>
                ))}
              </div>
            </section>

            {/* Total */}
            <div className="rounded-xl bg-gray-50 p-4">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Selected Items</span>
                <span>
                  {selectedItems.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              </div>

              <div className="mt-3 flex justify-between border-t pt-3">
                <span className="font-semibold text-gray-900">
                  Total Amount
                </span>

                <span className="text-xl font-bold text-[#788653]">
                  {formatPrice(total)}
                </span>
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex flex-col-reverse gap-3 border-t bg-white p-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-gray-300 px-5 py-3 font-medium text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                submitting ||
                loading ||
                selectedItems.length === 0 ||
                !customerName.trim() ||
                !customerPhone.trim()
              }
              className="rounded-lg bg-[#788653] px-6 py-3 font-semibold text-white transition hover:bg-[#4C5B35] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Creating Order..." : "Create Order"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
