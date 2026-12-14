"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
  useMemo,
  useRef,
} from "react";
import { useSession } from "next-auth/react";
import FloatingCart from "@/app/components/FloatingCart";
import CartDrawer from "@/app/components/CartDrawer";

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
      allowDineIn: boolean;
      allowPickup: boolean;
    };
  };
};

export type CartBusiness = {
  id: string;
  businessId: string;
  fulfillmentType: OrderType | null;
  businessInfo: {
    id: string;
    name: string;
  };
};

type GuestItemDetails = {
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  businessId: string;
  restaurantName: string;
  allowDineIn: boolean;
  allowPickup: boolean;
};

type CartContextType = {
  cart: CartItem[];
  businesses: CartBusiness[];
  loading: boolean;
  isGuest: boolean;
  totalItems: number;
  totalPrice: number;
  refreshCart: () => Promise<void>;
  addToCart: (menuItemId: string, details?: GuestItemDetails) => Promise<void>;
  updateQuantity: (menuItemId: string, quantity: number) => Promise<void>;
  removeFromCart: (menuItemId: string) => Promise<void>;
  orderTypes: Record<string, OrderType>;
  setOrderType: (businessId: string, type: OrderType) => void;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

const GUEST_CART_KEY = "guest-food-cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();

  const [serverCart, setServerCart] = useState<CartItem[]>([]);
  const [serverBusinesses, setServerBusinesses] = useState<CartBusiness[]>([]);
  const [guestCart, setGuestCart] = useState<CartItem[]>([]);
  const [guestLoaded, setGuestLoaded] = useState(false);

  const [loading, setLoading] = useState(true);
  const [orderTypes, setOrderTypes] = useState<Record<string, OrderType>>({});
  const [isCartOpen, setIsCartOpen] = useState(false);

  const mergeStarted = useRef(false);
  const userRole = session?.user?.role;

  const isBusiness = userRole === "BUSINESS";
  const isCustomer = userRole === "USER";
  const isGuest = status === "unauthenticated";

  const cart = isGuest ? guestCart : isCustomer ? serverCart : [];

  // Load guest cart from localStorage
  useEffect(() => {
    if (status === "loading") return;
    if (isBusiness || isCustomer) {
      setGuestCart([]);
      setGuestLoaded(true);
      setLoading(false);
      return;
    }

    try {
      const savedCart = localStorage.getItem(GUEST_CART_KEY);

      if (savedCart) {
        const parsed = JSON.parse(savedCart);

        if (Array.isArray(parsed)) {
          setGuestCart(parsed);
        }
      }
    } catch (error) {
      console.error("GUEST CART LOAD ERROR:", error);
      localStorage.removeItem(GUEST_CART_KEY);
    } finally {
      setGuestLoaded(true);
      setLoading(false);
    }
  }, [status, isBusiness, isCustomer]);

  // Save guest cart
  useEffect(() => {
    if (!guestLoaded || status !== "unauthenticated") return;

    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(guestCart));
  }, [guestCart, guestLoaded, status]);

  const refreshCart = useCallback(async () => {
    if (status !== "authenticated" || !isCustomer) {
      setServerCart([]);
      setServerBusinesses([]);
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/cart");

      if (!response.ok) {
        const errorText = await response.text();

        console.error("Cart API Error:", {
          status: response.status,
          statusText: response.statusText,
          response: errorText,
        });

        throw new Error(`Failed to fetch cart: ${response.status}`);
      }

      const data = await response.json();

      const items: CartItem[] = data.cart?.cartItem ?? [];
      const businesses: CartBusiness[] = data.cart?.cartBusiness ?? [];

      setServerCart(items);
      setServerBusinesses(businesses);

      const preferences: Record<string, OrderType> = {};

      businesses.forEach((business) => {
        if (business.fulfillmentType) {
          preferences[business.businessId] = business.fulfillmentType;
        }
      });

      setOrderTypes(preferences);
    } catch (error) {
      console.error("FETCH CART ERROR:", error);
    } finally {
      setLoading(false);
    }
  }, [status, isCustomer]);

  // Fetch authenticated user's cart
  useEffect(() => {
    if (status === "loading") return;

    if (isCustomer) {
      refreshCart();
    } else {
      setServerCart([]);
      setServerBusinesses([]);
      setLoading(false);
    }
  }, [status, isCustomer, refreshCart]);

  // Merge guest cart into database after login
  useEffect(() => {
    if (
      status !== "authenticated" ||
      !isCustomer ||
      !guestLoaded ||
      guestCart.length === 0 ||
      mergeStarted.current
    ) {
      return;
    }

    const mergeGuestCart = async () => {
      mergeStarted.current = true;

      try {
        for (const item of guestCart) {
          const response = await fetch("/api/cart", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              menuItemId: item.menuItemId,
              quantity: item.quantity,
            }),
          });

          if (!response.ok) {
            const errorData = await response.json().catch(() => null);

            console.error("GUEST CART MERGE ERROR:", {
              status: response.status,
              response: errorData,
            });

            throw new Error(errorData?.message || "Could not merge guest cart");
          }
        }

        setGuestCart([]);
        localStorage.removeItem(GUEST_CART_KEY);

        await refreshCart();
      } catch (error) {
        console.error("GUEST CART MERGE ERROR:", error);
        mergeStarted.current = false;
      }
    };

    mergeGuestCart();
  }, [status, isCustomer, guestLoaded, guestCart, refreshCart]);

  const addToCart = async (menuItemId: string, details?: GuestItemDetails) => {
    if (status === "loading") {
      throw new Error("Please wait...");
    }

    if (status === "unauthenticated") {
      if (!details) {
        throw new Error("Food item details are required");
      }

      const newItem: CartItem = {
        id: `guest-${menuItemId}`,
        menuItemId,
        quantity: 1,
        menuItem: {
          id: menuItemId,
          name: details.name,
          description: details.description,
          price: details.price,
          imageUrl: details.imageUrl,
          isAvailable: true,
          business: {
            id: details.businessId,
            name: details.restaurantName,
            allowDineIn: details.allowDineIn,
            allowPickup: details.allowPickup,
          },
        },
      };

      setGuestCart((previous) => {
        const existing = previous.find(
          (item) => item.menuItemId === menuItemId,
        );

        if (existing) {
          if (existing.quantity >= 99) {
            throw new Error("Maximum quantity is 99");
          }

          return previous.map((item) =>
            item.menuItemId === menuItemId
              ? { ...item, quantity: item.quantity + 1 }
              : item,
          );
        }

        return [...previous, newItem];
      });

      setIsCartOpen(true);
      return;
    }
    if (status === "authenticated" && !isCustomer) {
      throw new Error("Business accounts cannot add items to cart.");
    }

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
      throw new Error(data?.message || "Unable to add item");
    }

    await refreshCart();
    setIsCartOpen(true);
  };

  const updateQuantity = async (menuItemId: string, quantity: number) => {
    if (quantity <= 0) {
      await removeFromCart(menuItemId);
      return;
    }

    if (isGuest) {
      setGuestCart((previous) =>
        previous.map((item) =>
          item.menuItemId === menuItemId ? { ...item, quantity } : item,
        ),
      );
      return;
    }
    if (status === "authenticated" && !isCustomer) {
      throw new Error("Business accounts cannot add items to cart.");
    }

    const response = await fetch("/api/cart", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ menuItemId, quantity }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to update cart");
    }

    await refreshCart();
  };

  const removeFromCart = async (menuItemId: string) => {
    if (isGuest) {
      setGuestCart((previous) =>
        previous.filter((item) => item.menuItemId !== menuItemId),
      );
      return;
    }
    if (status === "authenticated" && !isCustomer) {
      throw new Error("Business accounts cannot add items to cart.");
    }

    const response = await fetch("/api/cart", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ menuItemId }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to remove item");
    }

    await refreshCart();
  };

  // Build restaurant groups from cart items.
  // This works for both guest and authenticated carts.
  const businesses = useMemo<CartBusiness[]>(() => {
    const groups = new Map<string, CartBusiness>();

    cart.forEach((item) => {
      const businessId = item.menuItem.business.id;

      if (!groups.has(businessId)) {
        const existing = serverBusinesses.find(
          (business) => business.businessId === businessId,
        );

        groups.set(businessId, {
          id: existing?.id ?? `cart-${businessId}`,
          businessId,
          fulfillmentType: existing?.fulfillmentType ?? null,
          businessInfo: {
            id: businessId,
            name: item.menuItem.business.name,
          },
        });
      }
    });

    return Array.from(groups.values());
  }, [cart, serverBusinesses]);

  const setOrderType = async (businessId: string, type: OrderType) => {
    if (!isCustomer && !isGuest) {
      throw new Error("Unauthorized cart operation.");
    }
    const response = await fetch("/api/cart/fulfillment", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        businessId,
        fulfillmentType: type,
      }),
    });

    const text = await response.text();

    let data;

    try {
      data = JSON.parse(text);
    } catch {
      console.error("Fulfillment API returned HTML:", text);
      throw new Error("Invalid server response");
    }

    if (!response.ok) {
      throw new Error(data.message || "Failed to update order type");
    }

    setOrderTypes((previous) => ({
      ...previous,
      [businessId]: type,
    }));
  };

  const totalItems = cart.reduce((total, item) => total + item.quantity, 0);

  const totalPrice = cart.reduce(
    (total, item) => total + Number(item.menuItem.price) * item.quantity,
    0,
  );

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);

  return (
    <CartContext.Provider
      value={{
        cart,
        businesses,
        loading,
        isGuest,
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
      {(isGuest || isCustomer) && status !== "loading" && (
        <>
          <FloatingCart />
          <CartDrawer />
        </>
      )}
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
