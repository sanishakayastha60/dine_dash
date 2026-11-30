"use client";

import { useState } from "react";

type Props = {
  orderId: string;
};

export default function CancelOrderButton({ orderId }: Props) {
  const [loading, setLoading] = useState(false);

  const handleCancelOrder = async () => {
    if (!window.confirm("Are you sure you want to cancel this order?")) {
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `/api/business/orders/${encodeURIComponent(orderId)}/cancel`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      const contentType = response.headers.get("content-type");

      if (!contentType?.includes("application/json")) {
        const responseText = await response.text();

        console.error("Unexpected API response:", responseText);

        throw new Error(
          `API returned non-JSON response. Status: ${response.status}`,
        );
      }

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to cancel order");
        return;
      }

      alert(data.message || "Order cancelled successfully!");

      window.location.reload();
    } catch (error) {
      console.error("Cancel order error:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Something went wrong while cancelling the order.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleCancelOrder}
      disabled={loading}
      className="mt-4 rounded-lg bg-red-500 px-5 py-2 text-white hover:bg-red-600 disabled:opacity-50"
    >
      {loading ? "Cancelling..." : "Cancel Order"}
    </button>
  );
}
