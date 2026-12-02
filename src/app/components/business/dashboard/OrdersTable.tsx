type BusinessOrder = {
  id: string;
  tokenNumber: string | null;
  totalAmount: unknown;
  status: string;
  fulfillmentType: string;
  createdAt: Date;
  order: {
    orderNumber: string;
    customerName: string;
    paymentStatus: string;
  };
};

export default function OrdersTable({ orders }: { orders: BusinessOrder[] }) {
  if (!orders.length) {
    return (
      <p className="py-8 text-center text-sm text-gray-500">
        No orders received today.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((item) => (
        <div
          key={item.id}
          className="flex items-center justify-between gap-3 border-b pb-4"
        >
          <div className="min-w-0">
            <p className="font-medium">#{item.order.orderNumber}</p>

            <p className="truncate text-xs text-gray-500">
              {item.order.customerName}
            </p>

            <p className="text-xs text-gray-400">{item.fulfillmentType}</p>
          </div>

          <div className="shrink-0 text-right">
            <p className="font-medium">
              Rs. {Number(item.totalAmount).toLocaleString()}
            </p>

            <span className="text-xs text-gray-500">{item.status}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
