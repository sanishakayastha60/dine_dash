import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { z } from "zod";

const statusSchema = z.object({
  status: z.enum(["ACCEPTED", "PREPARING", "READY", "COMPLETED", "REJECTED"]),
});

const transitions = {
  PENDING: ["ACCEPTED", "REJECTED"],
  ACCEPTED: ["PREPARING"],
  PREPARING: ["READY"],
  READY: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
  REJECTED: [],
} as const;

function generateToken() {
  return `PICK-${randomUUID().slice(0, 8).toUpperCase()}`;
}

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

    const validation = statusSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({ message: "Invalid status" }, { status: 400 });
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

    const updated = await prisma.$transaction(async (tx) => {
      const existingOrder = await tx.businessOrder.findFirst({
        where: {
          id,
          businessId: business.id,
        },
      });

      if (!existingOrder) {
        throw new Error("ORDER_NOT_FOUND");
      }

      const nextStatus = validation.data.status;
      const allowed = transitions[existingOrder.status];

      if (!(allowed as readonly string[]).includes(nextStatus)) {
        throw new Error("INVALID_STATUS_TRANSITION");
      }

      const result = await tx.businessOrder.updateMany({
        where: {
          id,
          businessId: business.id,
          status: existingOrder.status,
        },
        data: {
          status: nextStatus,
          ...(nextStatus === "ACCEPTED" && {
            tokenNumber: existingOrder.tokenNumber ?? generateToken(),
          }),
        },
      });

      if (result.count !== 1) {
        throw new Error("ORDER_ALREADY_UPDATED");
      }
      // Notify customer when restaurant accepts the order
      if (nextStatus === "ACCEPTED") {
        const acceptedOrder = await tx.businessOrder.findUnique({
          where: { id },
          include: {
            order: true,
          },
        });

        if (acceptedOrder) {
          await tx.customerNotification.create({
            data: {
              userId: acceptedOrder.order.userId,
              orderId: acceptedOrder.orderId,
              type: "ORDER_ACCEPTED",
              title: "Order Accepted!",
              message: `Your order ${acceptedOrder.order.orderNumber} has been accepted by the restaurant.`,
              link: "/orders",
            },
          });
        }
      }

      return tx.businessOrder.findUnique({
        where: { id },
        include: {
          orderItem: true,
          order: true,
        },
      });
    });

    return NextResponse.json({
      success: true,
      message: "Order status updated successfully",
      order: updated,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "ORDER_NOT_FOUND") {
        return NextResponse.json(
          { message: "Order not found" },
          { status: 404 },
        );
      }

      if (error.message === "INVALID_STATUS_TRANSITION") {
        return NextResponse.json(
          { message: "Invalid order status transition" },
          { status: 400 },
        );
      }

      if (error.message === "ORDER_ALREADY_UPDATED") {
        return NextResponse.json(
          {
            message:
              "This order has already been updated. Refresh and try again.",
          },
          { status: 409 },
        );
      }
    }

    console.error("UPDATE BUSINESS ORDER ERROR:", error);

    return NextResponse.json(
      { message: "Failed to update order" },
      { status: 500 },
    );
  }
}
