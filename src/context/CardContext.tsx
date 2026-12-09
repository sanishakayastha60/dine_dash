"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from "react";
import FloatingCart from "@/app/components/FloatingCart";
import CartDrawer from "@/app/components/CartDrawer";
import { useSession } from "next-auth/react";
export type OrderType = "DINE_IN" | "PICKUP";
export type CartItem = {
  id: string;
  menuItemId: string;
  quantity: number;
  menuItem: {
    id: string;
    name: string;
    description: string | null;
    price: number;
    imageUrl: string | null;
    isAvailable: boolean;
    business: {
      id: string;
      name: string;
    };
  };
};

export type CartBusiness = {
  id: string;
  businessId: string;
  fulfillmentType: OrderType;
  businessInfo: {
    id: string;
    name: string;
  };
};

type CartContextType = {
  cart: CartItem[];
  businesses: CartBusiness[];
  loading: boolean;
  totalItems: number;
  totalPrice: number;
  refreshCart: () => Promise<void>;
  addToCart: (menuItemId: string) => Promise<void>;
  updateQuantity: (menuItemId: string, quantity: number) => Promise<void>;
  removeFromCart: (menuItemId: string) => Promise<void>;
  orderTypes: Record<string, OrderType>;
  setOrderType: (businessId: string, type: OrderType) => void;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
};
const GUEST_CART_KEY = "guest-food-cart";

const CartContext = createContext<CartContextType | undefined>(undefined);

export async function CartProvider({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();

  const isGuest = status === "unauthenticated";
  const [cart, setCart] = useState<CartItem[]>([]);
  const [businesses, setBusinesses] = useState<CartBusiness[]>([]);
  const [loading, setLoading] = useState(true);
  const [orderTypes, setOrderTypes] = useState<Record<string, OrderType>>({});
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [guestCart, setGuestCart] = useState<CartItem[]>([]);

  const setOrderType = (businessId: string, type: OrderType) => {
    setOrderTypes((previous) => ({
      ...previous,
      [businessId]: type,
    }));
  };
  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);

  const refreshCart = useCallback(async () => {
    try {
      const response = await fetch("/api/cart");

      if (!response.ok) {
        if (response.status === 401) {
          setCart([]);
          setBusinesses([]);
          setOrderTypes({});
          return;
        }

        throw new Error("Failed to fetch cart");
      }

      const data = await response.json();
      const items: CartItem[] = data.cart?.cartItem ?? [];
      const cartBusinesses: CartBusiness[] = data.cart?.cartBusiness ?? [];

      setCart(items);
      setBusinesses(cartBusinesses);

      const preferences: Record<string, OrderType> = {};

      cartBusinesses.forEach((business) => {
        preferences[business.businessId] = business.fulfillmentType;
      });

      setOrderTypes(preferences);
    } catch (error) {
      console.error("FETCH CART ERROR:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  useEffect(() => {
    if (status !== "unauthenticated") return;

    const savedCart = localStorage.getItem(GUEST_CART_KEY);

    if (savedCart) {
      try {
        setGuestCart(JSON.parse(savedCart));
      } catch {
        localStorage.removeItem(GUEST_CART_KEY);
      }
    }

    setLoading(false);
  }, [status]);
  useEffect(() => {
    if (status === "unauthenticated") {
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(guestCart));
    }
  }, [guestCart, status]);
  const addToCart = async (menuItemId: string) => {
    const response = await fetch("/api/cart", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        menuItemId,
        quantity: 1,
      }),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      console.error("ADD TO CART ERROR:", {
        status: response.status,
        response: data,
      });

      throw new Error(
        data?.message || `Unable to add item (${response.status})`,
      );
    }

    await refreshCart();
    setIsCartOpen(true);
    return data;
  };

  // const addToCart = async (menuItemId: string, fulfillmentType: OrderType) => {
  //   const response = await fetch("/api/cart", {
  //     method: "POST",
  //     headers: {
  //       "Content-Type": "application/json",
  //     },
  //     body: JSON.stringify({ menuItemId, quantity: 1, fulfillmentType }),
  //   });

  //   const data = await response.json();
  //   if (!response.ok) {
  //     throw new Error(data.message || "Unable to add item");
  //   }

  //   await refreshCart();
  // };

  const updateQuantity = async (menuItemId: string, quantity: number) => {
    if (quantity <= 0) {
      await removeFromCart(menuItemId);
      return;
    }

    const response = await fetch("/api/cart", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ menuItemId, quantity }),
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.message || "Unable to update cart");
    }

    await refreshCart();
  };

  const removeFromCart = async (menuItemId: string) => {
    const response = await fetch("/api/cart", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ menuItemId }),
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.message || "Unable to remove item");
    }

    await refreshCart();
  };

  const totalItems = cart.reduce((total, item) => total + item.quantity, 0);

  const totalPrice = cart.reduce(
    (total, item) => total + Number(item.menuItem.price) * item.quantity,
    0,
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        businesses,
        loading,
        totalItems,
        totalPrice,
        refreshCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        orderTypes,
        setOrderType,
        isCartOpen,
        openCart,
        closeCart,
      }}
    >
      {children}
      <FloatingCart />
      <CartDrawer />
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}
