"use client";

import { Plus, Minus } from "lucide-react";
import { useCart, OrderType } from "@/context/CardContext";
import { useState } from "react";

type Props = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  restaurantName: string;
  businessId: string;
  allowDineIn: boolean;
  allowPickup: boolean;
};

export default function FoodItemCard({
  id,
  name,
  description,
  price,
  imageUrl,
  restaurantName,
  businessId,
  allowDineIn,
  allowPickup,
}: Props) {
  const { cart, addToCart, updateQuantity, orderTypes, setOrderType } =
    useCart();

  const [processing, setProcessing] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [success, setSuccess] = useState(false);
  const [addedOrderType, setAddedOrderType] = useState<OrderType | null>(null);

  const cartItem = cart.find((item) => item.menuItemId === id);
  const quantity = cartItem?.quantity ?? 0;
  const currentOrderType = orderTypes[businessId];
  const addItem = async (type: OrderType) => {
    try {
      setProcessing(true);
      await addToCart(id, type);
      setAddedOrderType(type);
      setSuccess(true);
      setShowOrderModal(false);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setProcessing(false);
    }
  };

  const handleSelectOrderType = async (type: OrderType) => {
    setOrderType(businessId, type);
    await addItem(type);
  };
  const handleAdd = async () => {
    if (!allowDineIn && !allowPickup) {
      alert("This restaurant is currently not accepting orders.");
      return;
    }

    if (allowDineIn && !allowPickup) {
      await handleSelectOrderType("DINE_IN");
      return;
    }

    if (!allowDineIn && allowPickup) {
      await handleSelectOrderType("PICKUP");
      return;
    }
    if (currentOrderType) {
      await addItem(currentOrderType);
      return;
    }

    setShowOrderModal(true);
  };
  const handleQuantity = async (newQuantity: number) => {
    try {
      setProcessing(true);
      await updateQuantity(id, newQuantity);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setProcessing(false);
    }
  };
  return (
    <>
      <div className="group relative w-full max-w-[280px] overflow-hidden bg-white shadow-md transition-all duration-300 hover:shadow-xl hover:shadow-[0_8px_25px_rgba(0,0,0,0.12)]">
        <span className="absolute left-0 top-0 h-[2px] w-0 z-20 bg-[#788653] transition-all duration-300 group-hover:w-full" />

        <span className="absolute right-0 top-0 h-0 w-[2px] z-20 bg-[#788653] transition-all duration-300 delay-300 group-hover:h-full" />

        <span className="absolute bottom-0 right-0 h-[2px] z-20 w-0 bg-[#788653] transition-all duration-300 delay-500 group-hover:w-full" />

        <span className="absolute bottom-0 left-0 h-0 w-[2px] z-20 bg-[#788653] transition-all duration-300 delay-700 group-hover:h-full" />
        <div className="relative h-48 overflow-hidden bg-gray-100">
          <img
            src={imageUrl || "/bg.jfif"}
            alt={name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />

          <span className="absolute bottom-3 left-3 rounded-md bg-white/95 px-3 py-1 text-xs font-bold text-gray-800 shadow-sm">
            {restaurantName}
          </span>
        </div>

        <div className="p-4">
          <h3 className="text-lg font-bold leading-tight tracking-tight text-gray-900">
            {name}
          </h3>

          <p className="mt-2 min-h-[40px] text-sm font-medium leading-5 text-gray-500 line-clamp-2">
            {description || "Delicious food prepared fresh for you."}
          </p>

          <div className="my-4 border-t border-gray-200" />
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                Price
              </p>

              <p className="text-xl font-extrabold tracking-tight text-gray-900">
                Rs. {price}
              </p>
            </div>

            {quantity === 0 ? (
              <button
                onClick={handleAdd}
                disabled={processing}
                className="bg-[#788653] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#F7F7F2] hover:shadow-xl hover:text-[#788653] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {processing ? (
                  "Adding..."
                ) : (
                  <div className="flex gap-1">
                    <Plus size={20} />
                    <span>Add</span>
                  </div>
                )}
              </button>
            ) : (
              <div className="flex items-center gap-3 rounded-lg border border-[#292D23] bg-[#292D23]/10 px-2 py-1.5">
                <button
                  disabled={processing}
                  onClick={() => handleQuantity(quantity - 1)}
                  className="flex h-7 w-7 items-center justify-center rounded-md bg-white text-lg font-bold text-[#292D23] shadow-sm hover:bg-[#292D23]/60 disabled:opacity-50"
                >
                  <Minus size={20} />
                </button>

                <span className="min-w-5 text-center text-base font-extrabold text-gray-900">
                  {quantity}
                </span>

                <button
                  disabled={processing}
                  onClick={() => handleQuantity(quantity + 1)}
                  className="flex h-7 w-7 items-center justify-center rounded-md bg-[#292D23] text-lg font-bold text-white hover:bg-[#292D23]/40 disabled:opacity-50"
                >
                  <Plus size={20} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      {showOrderModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl">
            <h2 className="text-2xl font-extrabold tracking-tight text-gray-900">
              Choose Order Type
            </h2>

            <p className="mt-2 text-sm font-medium text-gray-500">
              Select how you would like to enjoy your food.
            </p>

            <p className="mt-1 text-sm font-bold text-red-600">
              {restaurantName}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-4">
              {allowDineIn && (
                <button
                  disabled={processing}
                  onClick={() => handleSelectOrderType("DINE_IN")}
                  className="rounded-xl border-2 border-gray-200 p-5 text-center transition-all hover:border-red-500 hover:bg-red-50 disabled:opacity-50"
                >
                  <div className="text-4xl">🍽️</div>
                  <h3 className="mt-3 font-extrabold text-gray-900">Dine In</h3>
                  <p className="mt-1 text-xs font-medium text-gray-500">
                    Eat at restaurant
                  </p>
                </button>
              )}

              {allowPickup && (
                <button
                  disabled={processing}
                  onClick={() => handleSelectOrderType("PICKUP")}
                  className="rounded-xl border-2 border-gray-200 p-5 text-center transition-all hover:border-red-500 hover:bg-red-50 disabled:opacity-50"
                >
                  <div className="text-4xl">🛍️</div>
                  <h3 className="mt-3 font-extrabold text-gray-900">Pickup</h3>
                  <p className="mt-1 text-xs font-medium text-gray-500">
                    Collect your food
                  </p>
                </button>
              )}
            </div>

            <button
              onClick={() => setShowOrderModal(false)}
              className="mt-6 w-full rounded-lg bg-gray-100 py-3 font-bold text-gray-600 transition hover:bg-gray-200"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
      {success && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-7 text-center shadow-2xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-4xl font-bold text-green-600">
              ✓
            </div>

            <h2 className="mt-4 text-2xl font-extrabold text-gray-900">
              Added to Cart!
            </h2>

            <p className="mt-2 font-medium text-gray-500">
              {name} added successfully.
            </p>

            <div className="mt-4 rounded-lg bg-gray-50 p-3">
              <p className="text-sm text-gray-500">Order Type</p>

              <p className="mt-1 font-extrabold text-gray-900">
                {addedOrderType === "DINE_IN" ? "Dine In" : "Pickup"}
              </p>
            </div>

            <button
              onClick={() => setSuccess(false)}
              className="mt-5 w-full rounded-lg bg-red-600 py-3 font-bold text-white shadow-sm transition hover:bg-red-700"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      )}
    </>
  );
}
// add lai click garda order ko number dekhine garne
// <div className="w-64 border rounded-xl shadow-sm overflow-hidden bg-white">
//   <div>
//     <img
//       src={imageUrl || "/bg.jfif"}
//       alt={name}
//       className="w-full h-44 object-cover"
//     />
//   </div>

//   <div className="p-3">
//     <p className="text-sm text-gray-600">{restaurantName}</p>

//     <h3 className="font-bold text-lg">{name}</h3>

//     <p className="text-sm text-gray-500 line-clamp-2 min-h-10">
//       {description || "Delicious food prepared fresh for you."}
//     </p>

//     <hr className="my-2" />

//     <div className="flex justify-between pt-2 items-center">
//       <p className="font-semibold">Rs. {price}</p>

//       {quantity === 0 ? (
//         <button
//           onClick={handleAdd}
//           disabled={processing}
//           className="bg-red-200 px-4 py-1 rounded-xl hover:bg-red-300 disabled:opacity-50"
//         >
//           {processing ? "Adding..." : "Add"}
//         </button>
//       ) : (
//         <div className="flex items-center gap-3 bg-red-100 rounded-xl px-2 py-1">
//           <button
//             disabled={processing}
//             onClick={() => handleQuantity(quantity - 1)}
//             className="font-bold text-lg px-1"
//           >
//             −
//           </button>

//           <span className="font-semibold">{quantity}</span>

//           <button
//             disabled={processing}
//             onClick={() => handleQuantity(quantity + 1)}
//             className="font-bold text-lg px-1"
//           >
//             +
//           </button>
//         </div>
//       )}
//     </div>
//   </div>

//   {/* Order Type Modal */}
//   {showOrderModal && (
//     <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4">
//       <div className="bg-white rounded-2xl p-6 w-full max-w-md">
//         <h2 className="text-xl font-bold mb-2">
//           How would you like to order?
//         </h2>

//         <p className="text-gray-500 text-sm mb-4">{restaurantName}</p>

//         <div className="grid grid-cols-2 gap-3">
//           {allowDineIn && (
//             <button
//               disabled={processing}
//               onClick={() => handleSelectOrderType("DINE_IN")}
//               className="border-2 rounded-xl p-4 hover:border-red-500 disabled:opacity-50"
//             >
//               <div className="text-3xl">🍽️</div>
//               <h3 className="font-bold mt-2">Dine In</h3>
//               <p className="text-xs text-gray-500">
//                 Eat at the restaurant
//               </p>
//             </button>
//           )}

//           {allowPickup && (
//             <button
//               disabled={processing}
//               onClick={() => handleSelectOrderType("PICKUP")}
//               className="border-2 rounded-xl p-4 hover:border-red-500 disabled:opacity-50"
//             >
//               <div className="text-3xl">🛍️</div>
//               <h3 className="font-bold mt-2">Pickup</h3>
//               <p className="text-xs text-gray-500">Collect your food</p>
//             </button>
//           )}
//         </div>

//         <button
//           onClick={() => setShowOrderModal(false)}
//           className="w-full mt-4 text-gray-500"
//         >
//           Cancel
//         </button>
//       </div>
//     </div>
//   )}

//   {/* Success Modal */}
//   {success && (
//     <div className="fixed inset-0 z-[100] bg-black/40 flex items-center justify-center p-4">
//       <div className="bg-white rounded-2xl p-6 w-full max-w-sm text-center">
//         <div className="text-green-500 text-4xl">✓</div>

//         <h2 className="text-xl font-bold mt-2">Added to Cart!</h2>

//         <p className="text-gray-500 mt-2">{name} added successfully.</p>

//         <p className="text-sm mt-2">
//           Order Type:{" "}
//           <strong>
//             {addedOrderType === "DINE_IN" ? "Dine In" : "Pickup"}
//           </strong>
//         </p>

//         <button
//           onClick={() => setSuccess(false)}
//           className="mt-5 w-full bg-red-500 text-white py-3 rounded-xl"
//         >
//           Continue Shopping
//         </button>
//       </div>
//     </div>
//   )}
// </div>
