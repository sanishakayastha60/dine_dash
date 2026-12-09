import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { z } from "zod";

const checkoutSchema = z.object({
  customerName: z.string().trim().min(2).max(80).optional(),
  customerEmail: z.string().email().optional(),
  customerPhone: z.string().trim().min(7).max(20).optional(),
});

function generateOrderNumber() {
  return `ORD-${randomUUID().slice(0, 8).toUpperCase()}`;
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "USER") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validation = checkoutSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { message: "Invalid customer information" },
        { status: 400 },
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      // Customer information
      const customer = await tx.user.findUnique({
        where: { id: user.id },
        select: {
          name: true,
          email: true,
          phone: true,
        },
      });

      if (!customer) {
        throw new Error("CUSTOMER_NOT_FOUND");
      }

      const customerName = validation.data.customerName || customer.name;

      const customerEmail = validation.data.customerEmail || customer.email;

      const customerPhone = validation.data.customerPhone || customer.phone;

      if (!customerName || !customerEmail) {
        throw new Error("CUSTOMER_INFORMATION_REQUIRED");
      }

      // Fetch cart
      const cart = await tx.cart.findUnique({
        where: { userId: user.id },
        include: {
          cartItem: {
            include: {
              menuItem: {
                include: {
                  business: true,
                },
              },
            },
          },
          cartBusiness: true,
        },
      });

      if (!cart || cart.cartItem.length === 0) {
        throw new Error("CART_EMPTY");
      }

      // Check availability
      const unavailableItems = cart.cartItem.filter(
        (item) => !item.menuItem.isAvailable,
      );

      if (unavailableItems.length > 0) {
        throw new Error("ITEMS_UNAVAILABLE");
      }

      // Group items by restaurant
      const groupedItems = new Map<string, typeof cart.cartItem>();

      for (const item of cart.cartItem) {
        const businessId = item.menuItem.businessId;

        const existing = groupedItems.get(businessId) || [];

        existing.push(item);

        groupedItems.set(businessId, existing);
      }

      // Resolve fulfillment type for every restaurant
      const restaurantGroups = [];

      for (const [businessId, items] of groupedItems.entries()) {
        const business = items[0].menuItem.business;

        const preference = cart.cartBusiness.find(
          (entry) => entry.businessId === businessId,
        );

        let fulfillmentType = preference?.fulfillmentType;

        // Automatically select when only one option is available
        if (!fulfillmentType) {
          if (business.allowDineIn && !business.allowPickup) {
            fulfillmentType = "DINE_IN";
          } else if (!business.allowDineIn && business.allowPickup) {
            fulfillmentType = "PICKUP";
          } else if (business.allowDineIn && business.allowPickup) {
            throw new Error("FULFILLMENT_NOT_FOUND");
          } else {
            throw new Error("RESTAURANT_UNAVAILABLE");
          }
        }

        // Validate saved preference
        if (
          (fulfillmentType === "DINE_IN" && !business.allowDineIn) ||
          (fulfillmentType === "PICKUP" && !business.allowPickup)
        ) {
          throw new Error("INVALID_FULFILLMENT");
        }

        // Save automatically selected preference
        await tx.cartBusiness.upsert({
          where: {
            cartId_businessId: {
              cartId: cart.id,
              businessId,
            },
          },
          create: {
            id: randomUUID(),
            cartId: cart.id,
            businessId,
            fulfillmentType,
            updatedAt: new Date(),
          },
          update: {
            fulfillmentType,
            updatedAt: new Date(),
          },
        });

        const restaurantTotal = items.reduce((total, item) => {
          const price = new Prisma.Decimal(item.menuItem.price.toString());

          return total.plus(price.mul(item.quantity));
        }, new Prisma.Decimal(0));

        restaurantGroups.push({
          businessId,
          fulfillmentType,
          items,
          totalAmount: restaurantTotal,
        });
      }

      // Calculate total
      const grandTotal = restaurantGroups.reduce(
        (total, restaurant) => total.plus(restaurant.totalAmount),
        new Prisma.Decimal(0),
      );

      // Create master order
      const order = await tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          userId: user.id,
          customerName,
          customerEmail,
          customerPhone,
          totalAmount: grandTotal,
          paymentMethod: "CASH",
          paymentStatus: "PENDING",
        },
      });

      // Create restaurant orders
      for (const restaurant of restaurantGroups) {
        await tx.businessOrder.create({
          data: {
            orderId: order.id,
            businessId: restaurant.businessId,
            fulfillmentType: restaurant.fulfillmentType,
            totalAmount: restaurant.totalAmount,

            orderItem: {
              create: restaurant.items.map((item) => ({
                menuItemId: item.menuItemId,
                menuItemName: item.menuItem.name,
                quantity: item.quantity,
                price: new Prisma.Decimal(item.menuItem.price.toString()),
              })),
            },
          },
        });

        await tx.notification.create({
          data: {
            businessId: restaurant.businessId,
            type: "NEW_ORDER",
            title: "New Order Received",
            message: `${customerName} placed a new order #${order.orderNumber}`,
            link: "/business/orders",
          },
        });
      }

      // Clear cart
      await tx.cartItem.deleteMany({
        where: { cartId: cart.id },
      });

      await tx.cartBusiness.deleteMany({
        where: { cartId: cart.id },
      });

      return tx.order.findUnique({
        where: { id: order.id },
        include: {
          businessOrder: {
            include: {
              businessInfo: {
                select: {
                  id: true,
                  name: true,
                  address: true,
                },
              },
              orderItem: true,
            },
          },
        },
      });
    });

    return NextResponse.json(
      {
        message: "Order placed successfully",
        order: result,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof Error) {
      const messages: Record<string, string> = {
        CUSTOMER_NOT_FOUND: "Customer not found",
        CUSTOMER_INFORMATION_REQUIRED:
          "Please provide your name and email address",
        CART_EMPTY: "Your cart is empty",
        ITEMS_UNAVAILABLE:
          "Some items are unavailable. Please update your cart.",
        FULFILLMENT_NOT_FOUND:
          "Please select Dine In or Pickup for every restaurant.",
        RESTAURANT_UNAVAILABLE:
          "This restaurant is currently not accepting orders.",
        INVALID_FULFILLMENT:
          "The selected ordering method is no longer available.",
      };

      if (messages[error.message]) {
        return NextResponse.json(
          { message: messages[error.message] },
          { status: 400 },
        );
      }
    }

    console.error("PLACE ORDER ERROR:", error);

    return NextResponse.json(
      { message: "Failed to place order. Please try again." },
      { status: 500 },
    );
  }
}
