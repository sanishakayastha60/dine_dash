import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/getCurrentUser";

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "USER") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { businessId, fulfillmentType } = body;

    if (
      typeof businessId !== "string" ||
      !["DINE_IN", "PICKUP"].includes(fulfillmentType)
    ) {
      return NextResponse.json({ message: "Invalid request" }, { status: 400 });
    }

    const cart = await prisma.cart.findUnique({
      where: { userId: user.id },
      select: { id: true },
    });

    if (!cart) {
      return NextResponse.json({ message: "Cart not found" }, { status: 404 });
    }

    const preference = await prisma.cartBusiness.findUnique({
      where: {
        cartId_businessId: {
          cartId: cart.id,
          businessId,
        },
      },
    });

    if (!preference) {
      return NextResponse.json(
        { message: "Restaurant not found in cart" },
        { status: 404 },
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

    if (
      (fulfillmentType === "DINE_IN" && !business.allowDineIn) ||
      (fulfillmentType === "PICKUP" && !business.allowPickup)
    ) {
      return NextResponse.json(
        { message: "This restaurant does not support this order type" },
        { status: 400 },
      );
    }

    await prisma.cartBusiness.update({
      where: {
        cartId_businessId: {
          cartId: cart.id,
          businessId,
        },
      },
      data: { fulfillmentType },
    });

    return NextResponse.json({
      message: "Order type updated successfully",
    });
  } catch (error) {
    console.error("UPDATE FULFILLMENT ERROR:", error);

    return NextResponse.json(
      { message: "Failed to update order type" },
      { status: 500 },
    );
  }
}
