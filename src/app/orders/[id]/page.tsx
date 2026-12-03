import { Suspense } from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import OrderAutoRefresh from "./OrderAutoRefresh";
import CancelOrderButton from "@/app/components/CancelOrderButton";
type Props = {
  params: Promise<{ id: string }>;
};

const statusStyles: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  ACCEPTED: "bg-blue-100 text-blue-800",
  PREPARING: "bg-purple-100 text-purple-800",
  READY: "bg-green-100 text-green-800",
  COMPLETED: "bg-gray-100 text-gray-700",
  CANCELLED: "bg-red-100 text-red-800",
  REJECTED: "bg-red-100 text-red-800",
};

const statusLabels: Record<string, string> = {
  PENDING: "Waiting for Confirmation",
  ACCEPTED: "Order Accepted",
  PREPARING: "Preparing Your Order",
  READY: "Ready for Collection",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  REJECTED: "Rejected",
};

// Server Component: Suspense boundary
export default function OrderConfirmationPage(props: Props) {
  return (
    <Suspense
      fallback={
        <div className="text-center py-20">Loading order details...</div>
      }
    >
      <OrderConfirmationContent {...props} />
    </Suspense>
  );
}

// All dynamic data access stays inside this component
async function OrderConfirmationContent({ params }: Props) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/login");
  }

  if (session.user.role !== "USER") {
    redirect("/");
  }

  const { id } = await params;

  const order = await prisma.order.findFirst({
    where: {
      id,
      userId: session.user.id,
    },
    include: {
      businessOrder: {
        include: {
          businessInfo: {
            select: {
              name: true,
              address: true,
            },
          },
          orderItem: true,
        },
      },
    },
  });

  if (!order) {
    notFound();
  }

  const hasPendingOrders = order.businessOrder.some(
    (businessOrder) => businessOrder.status === "PENDING",
  );

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      {/* Auto Refresh */}
      <OrderAutoRefresh />

      {/* Success Message */}
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold text-green-600">
          Order Placed Successfully!
        </h1>

        <p className="mt-2 text-gray-500">
          {hasPendingOrders
            ? "Your order has been sent. Waiting for business confirmation."
            : "Your order is being processed."}
        </p>
      </div>

      {/* Master Order */}
      <div className="mb-6 rounded-xl border p-5">
        <p className="text-sm text-gray-500">Master Order Number</p>

        <h2 className="mt-1 text-2xl font-bold">{order.orderNumber}</h2>

        <p className="mt-3 text-sm text-gray-500">
          Customer: {order.customerName}
        </p>

        <p className="text-sm text-gray-500">Phone: {order.customerPhone}</p>

        <p className="mt-2 text-sm text-gray-500">
          Date: {order.createdAt.toLocaleString()}
        </p>
      </div>

      {/* Business Orders */}
      <div className="space-y-6">
        {order.businessOrder.map((businessOrder) => (
          <div
            key={businessOrder.id}
            className="overflow-hidden rounded-xl border"
          >
            {/* Business Header */}
            <div className="bg-gray-50 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold">
                    {businessOrder.businessInfo.name}
                  </h2>

                  <div className="mt-2">
                    {businessOrder.fulfillmentType === "DINE_IN" ? (
                      <span className="inline-block rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">
                        🍽️ Dine In
                      </span>
                    ) : (
                      <span className="inline-block rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-700">
                        🛍️ Pickup
                      </span>
                    )}
                  </div>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    statusStyles[businessOrder.status] ||
                    "bg-gray-100 text-gray-700"
                  }`}
                >
                  {statusLabels[businessOrder.status] || businessOrder.status}
                </span>
              </div>

              <p className="mt-1 text-sm text-gray-500">
                {businessOrder.businessInfo.address}
              </p>

              <div className="mt-3">
                <span className="text-sm font-medium text-gray-500">
                  Order Type:
                </span>

                <span className="ml-2 rounded-full bg-red-100 px-3 py-1 text-sm font-semibold text-red-700">
                  {businessOrder.fulfillmentType === "DINE_IN"
                    ? "🍽️ Dine In"
                    : "🛍️ Pickup"}
                </span>
              </div>

              {/* Cancel Order */}
              {businessOrder.status === "PENDING" && (
                <CancelOrderButton orderId={businessOrder.id} />
              )}

              {/* Order Token */}
              {businessOrder.status === "ACCEPTED" ||
              businessOrder.status === "PREPARING" ||
              businessOrder.status === "READY" ||
              businessOrder.status === "COMPLETED" ? (
                businessOrder.tokenNumber && (
                  <div className="mt-5 rounded-xl border-2 border-dashed border-green-400 bg-white p-5 text-center">
                    <p className="text-sm text-gray-500">
                      {businessOrder.fulfillmentType === "DINE_IN"
                        ? "Your Dine-In Order Number"
                        : "Your Pickup Token"}
                    </p>

                    <h3 className="mt-2 text-3xl font-extrabold tracking-wider text-green-600">
                      {businessOrder.tokenNumber}
                    </h3>

                    <p className="mt-2 text-xs text-gray-500">
                      {businessOrder.fulfillmentType === "DINE_IN"
                        ? "Show this number to the restaurant staff when you arrive."
                        : "Show this token when collecting your order."}
                    </p>
                  </div>
                )
              ) : businessOrder.status === "PENDING" ? (
                <div className="mt-5 rounded-xl border border-yellow-200 bg-yellow-50 p-5 text-center">
                  <div className="text-3xl">⏳</div>

                  <h3 className="mt-2 font-semibold text-yellow-800">
                    Waiting for Confirmation
                  </h3>

                  <p className="mt-1 text-sm text-yellow-700">
                    Your order is waiting for restaurant confirmation. Your
                    order number will be generated once accepted.
                  </p>
                </div>
              ) : null}
            </div>

            {/* Ordered Items */}
            <div className="p-5">
              <h3 className="mb-4 font-semibold">Ordered Items</h3>

              <div className="space-y-3">
                {businessOrder.orderItem.map((item) => (
                  <div key={item.id} className="flex justify-between gap-3">
                    <div>
                      <p className="font-medium">{item.menuItemName}</p>

                      <p className="text-sm text-gray-500">
                        Rs. {Number(item.price).toFixed(2)} × {item.quantity}
                      </p>
                    </div>

                    <p className="font-semibold">
                      Rs. {(Number(item.price) * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>

              <hr className="my-4" />

              <div className="flex justify-between font-bold">
                <span>Restaurant Total</span>

                <span>Rs. {Number(businessOrder.totalAmount).toFixed(2)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Grand Total */}
      <div className="mt-6 rounded-xl border p-5">
        <div className="flex justify-between text-lg font-bold">
          <span>Grand Total</span>

          <span>Rs. {Number(order.totalAmount).toFixed(2)}</span>
        </div>

        <p className="mt-2 text-sm text-gray-500">
          Payment Method: {order.paymentMethod}
        </p>

        <p className="text-sm text-gray-500">
          Payment Status: {order.paymentStatus}
        </p>
      </div>

      {/* Continue Shopping */}
      <Link
        href="/"
        className="mt-8 block rounded-xl bg-red-500 py-3 text-center font-semibold text-white hover:bg-red-600"
      >
        Continue Shopping
      </Link>
    </main>
  );
}
