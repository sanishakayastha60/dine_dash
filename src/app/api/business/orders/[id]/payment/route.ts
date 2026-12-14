import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { z } from "zod";

const paymentSchema = z.object({
  paymentStatus: z.enum(["PENDING", "PAID"]),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "BUSINESS") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    let body;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: "Invalid request body" },
        { status: 400 },
      );
    }

    const validation = paymentSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { message: "Invalid payment status" },
        { status: 400 },
      );
    }

    const business = await prisma.businessInfo.findUnique({
      where: { userId: user.id },
      select: { id: true },
    });

    if (!business) {
      return NextResponse.json(
        { message: "Business not found" },
        { status: 404 },
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      // Verify that this order belongs to the business.
      const businessOrder = await tx.businessOrder.findFirst({
        where: {
          id,
          businessId: business.id,
        },
        select: {
          id: true,
          orderId: true,
        },
      });

      if (!businessOrder) {
        throw new Error("ORDER_NOT_FOUND");
      }

      // Update the master order payment status.
      const updatedOrder = await tx.order.update({
        where: {
          id: businessOrder.orderId,
        },
        data: {
          paymentStatus: validation.data.paymentStatus,
        },
        select: {
          id: true,
          paymentStatus: true,
        },
      });

      return updatedOrder;
    });

    return NextResponse.json({
      success: true,
      message: "Payment status updated successfully",
      paymentStatus: result.paymentStatus,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "ORDER_NOT_FOUND") {
      return NextResponse.json({ message: "Order not found" }, { status: 404 });
    }

    console.error("UPDATE PAYMENT STATUS ERROR:", error);

    return NextResponse.json(
      { message: "Failed to update payment status" },
      { status: 500 },
    );
  }
}
