import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { randomUUID } from "node:crypto";

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "USER") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { businessId, fulfillmentType } = await request.json();

    if (
      typeof businessId !== "string" ||
      !["DINE_IN", "PICKUP"].includes(fulfillmentType)
    ) {
      return NextResponse.json(
        { message: "Invalid fulfillment information" },
        { status: 400 },
      );
    }

    const business = await prisma.businessInfo.findUnique({
      where: { id: businessId },
      select: {
        allowDineIn: true,
        allowPickup: true,
      },
    });

    if (!business) {
      return NextResponse.json(
        { message: "Restaurant not found" },
        { status: 404 },
      );
    }

    if (fulfillmentType === "DINE_IN" && !business.allowDineIn) {
      return NextResponse.json(
        { message: "Dine In is unavailable" },
        { status: 400 },
      );
    }

    if (fulfillmentType === "PICKUP" && !business.allowPickup) {
      return NextResponse.json(
        { message: "Pickup is unavailable" },
        { status: 400 },
      );
    }

    await prisma.$transaction(async (tx) => {
      const cart = await tx.cart.findUnique({
        where: { userId: user.id },
        select: { id: true },
      });

      if (!cart) {
        throw new Error("CART_NOT_FOUND");
      }

      const itemCount = await tx.cartItem.count({
        where: {
          cartId: cart.id,
          menuItem: { businessId },
        },
      });

      if (itemCount === 0) {
        throw new Error("NO_ITEMS_FOR_BUSINESS");
      }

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
    });

    return NextResponse.json({
      message: "Ordering method updated",
    });
  } catch (error) {
    console.error("UPDATE FULFILLMENT ERROR:", error);

    if (error instanceof Error) {
      if (error.message === "CART_NOT_FOUND") {
        return NextResponse.json(
          { message: "Cart not found" },
          { status: 404 },
        );
      }

      if (error.message === "NO_ITEMS_FOR_BUSINESS") {
        return NextResponse.json(
          { message: "No items found for this restaurant" },
          { status: 400 },
        );
      }
    }

    return NextResponse.json(
      { message: "Failed to update ordering method" },
      { status: 500 },
    );
  }
}
