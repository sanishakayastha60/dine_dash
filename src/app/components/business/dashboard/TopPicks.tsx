interface TopProduct {
  id: string;
  name: string;
  quantity: number;
}

interface TopPicksProps {
  products: TopProduct[];
}

export default function TopPicks({ products }: TopPicksProps) {
  const maxQuantity = Math.max(
    ...products.map((product) => product.quantity),
    1,
  );

  return (
    <div className="space-y-5">
      {products.length === 0 ? (
        <div className="py-10 text-center">
          <p className="text-sm font-medium text-gray-600">
            No popular items yet
          </p>

          <p className="mt-1 text-xs text-gray-400">
            Completed sales will appear here.
          </p>
        </div>
      ) : (
        products.map((product, index) => (
          <div key={product.id} className="flex items-center gap-3">
            {/* Ranking */}
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-semibold ${
                index === 0
                  ? "bg-green-100 text-green-700"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              {index + 1}
            </div>

            {/* Product details */}
            <div className="min-w-0 flex-1">
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="truncate text-sm font-medium text-gray-800">
                  {product.name}
                </p>

                <p className="shrink-0 text-xs font-semibold text-gray-600">
                  {product.quantity} sold
                </p>
              </div>

              {/* Sales progress */}
              <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-green-500 transition-all"
                  style={{
                    width: `${(product.quantity / maxQuantity) * 100}%`,
                  }}
                />
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
