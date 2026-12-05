"use client";

import { ShoppingCart } from "lucide-react";
import { useCart } from "@/context/CardContext";

export default function FloatingCart() {
  const { openCart, totalItems, isCartOpen } = useCart();

  return (
    <button
      onClick={openCart}
      aria-label="Open shopping cart"
      className={`fixed right-0 top-1/2 z-[80] flex -translate-y-1/2 flex-col items-center bg-[#292D23] px-3 py-5 text-white shadow-2xl transition-transform duration-300 ease-in-out hover:bg-[#788653] ${
        isCartOpen ? "translate-x-full" : "translate-x-0"
      }`}
    >
      <div className="flex flex-col items-start">
        <span
          className="text-xs md:text-sm font-bold tracking-[0.2em]"
          style={{
            writingMode: "vertical-rl",
            transform: "rotate(180deg)",
          }}
        >
          CART ({totalItems})
        </span>
      </div>
    </button>
  );
}
