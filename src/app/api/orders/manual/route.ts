import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { z } from "zod";

const manualOrderSchema = z.object({
  customerName: z.string().trim().min(2).max(80),
  customerPhone: z.string().trim().min(7).max(20),
  customerEmail: z.union([z.string().email(), z.literal("")]).optional(),
  fulfillmentType: z.enum(["DINE_IN", "PICKUP"]),
  paymentStatus: z.enum(["PENDING", "PAID"]).default("PENDING"),
  items: z
    .array(
      z.object({
        menuItemId: z.string().uuid(),
        quantity: z.number().int().min(1).max(100),
      }),
    )
    .min(1),
});

function generateOrderNumber() {
  return `ORD-${randomUUID().slice(0, 8).toUpperCase()}`;
}

function generateTokenNumber() {
  return `T-${randomUUID().slice(0, 8).toUpperCase()}`;
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "BUSINESS") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validation = manualOrderSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { message: "Invalid manual order information." },
        { status: 400 },
      );
    }

    const {
      customerName,
      customerPhone,
      customerEmail,
      fulfillmentType,
      paymentStatus,
      items,
    } = validation.data;

    const result = await prisma.$transaction(async (tx) => {
      // Find the business belonging to the logged-in user.
      const business = await tx.businessInfo.findUnique({
        where: {
          userId: user.id,
        },
      });

      if (!business) {
        throw new Error("BUSINESS_NOT_FOUND");
      }

      // Validate fulfillment type.
      if (
        (fulfillmentType === "DINE_IN" && !business.allowDineIn) ||
        (fulfillmentType === "PICKUP" && !business.allowPickup)
      ) {
        throw new Error("FULFILLMENT_UNAVAILABLE");
      }

      // Combine duplicate menu items.
      const quantities = new Map<string, number>();

      for (const item of items) {
        quantities.set(
          item.menuItemId,
          (quantities.get(item.menuItemId) || 0) + item.quantity,
        );
      }

      const normalizedItems = Array.from(quantities.entries());

      if (normalizedItems.some(([, quantity]) => quantity > 100)) {
        throw new Error("INVALID_QUANTITY");
      }

      // Fetch menu items from this business only.
      const menuItems = await tx.menuItem.findMany({
        where: {
          id: {
            in: normalizedItems.map(([id]) => id),
          },
          businessId: business.id,
          isAvailable: true,
        },
      });

      if (menuItems.length !== normalizedItems.length) {
        throw new Error("ITEMS_UNAVAILABLE");
      }

      // Calculate total using database prices.
      const orderItems = normalizedItems.map(([id, quantity]) => {
        const menuItem = menuItems.find((item) => item.id === id);

        if (!menuItem) {
          throw new Error("ITEMS_UNAVAILABLE");
        }

        return {
          menuItemId: menuItem.id,
          menuItemName: menuItem.name,
          quantity,
          price: new Prisma.Decimal(menuItem.price.toString()),
        };
      });

      const totalAmount = orderItems.reduce(
        (total, item) => total.plus(item.price.mul(item.quantity)),
        new Prisma.Decimal(0),
      );

      // Create master order.
      const order = await tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),

          // Walk-in customer, no registered account.
          userId: null,

          customerName,
          customerPhone,
          customerEmail: customerEmail || null,

          totalAmount,
          paymentMethod: "CASH",
          paymentStatus,
        },
      });

      // Create accepted business order.
      const businessOrder = await tx.businessOrder.create({
        data: {
          orderId: order.id,
          businessId: business.id,
          fulfillmentType,
          status: "ACCEPTED",
          totalAmount,
          tokenNumber: generateTokenNumber(),

          orderItem: {
            create: orderItems,
          },
        },
        include: {
          orderItem: true,
          order: true,
        },
      });

      // Notify the business.
      await tx.notification.create({
        data: {
          businessId: business.id,
          type: "NEW_ORDER",
          title: "Manual Order Created",
          message: `A manual order was created for ${customerName} (#${order.orderNumber}).`,
          link: "/business/orders",
        },
      });

      return businessOrder;
    });

    return NextResponse.json(
      {
        success: true,
        message: "Manual order created successfully.",
        order: result,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof Error) {
      const messages: Record<string, string> = {
        BUSINESS_NOT_FOUND: "Business profile not found.",
        FULFILLMENT_UNAVAILABLE: "This fulfillment option is not available.",
        ITEMS_UNAVAILABLE:
          "Some menu items are unavailable or do not belong to your business.",
        INVALID_QUANTITY: "Maximum quantity per item is 100.",
      };

      if (messages[error.message]) {
        return NextResponse.json(
          { message: messages[error.message] },
          { status: 400 },
        );
      }
    }

    console.error("MANUAL ORDER ERROR:", error);

    return NextResponse.json(
      { message: "Failed to create manual order." },
      { status: 500 },
    );
  }
}
