import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/getCurrentUser";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "USER") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const result = await prisma.$transaction(async (tx) => {
      const updated = await tx.businessOrder.updateMany({
        where: {
          id,
          status: "PENDING",
          order: {
            userId: user.id,
          },
        },
        data: {
          status: "CANCELLED",
        },
      });

      if (updated.count === 0) {
        const existingOrder = await tx.businessOrder.findFirst({
          where: {
            id,
            order: {
              userId: user.id,
            },
          },
          select: {
            status: true,
          },
        });

        if (!existingOrder) {
          throw new Error("ORDER_NOT_FOUND");
        }

        throw new Error("CANNOT_CANCEL_ORDER");
      }

      return tx.businessOrder.findUnique({
        where: { id },
        include: {
          businessInfo: {
            select: {
              id: true,
              name: true,
            },
          },
          orderItem: true,
        },
      });
    });

    return NextResponse.json({
      success: true,
      message: "Order cancelled successfully",
      order: result,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "ORDER_NOT_FOUND") {
        return NextResponse.json(
          { message: "Order not found" },
          { status: 404 },
        );
      }

      if (error.message === "CANNOT_CANCEL_ORDER") {
        return NextResponse.json(
          {
            message:
              "This order can no longer be cancelled because the business has already accepted or processed it.",
          },
          { status: 400 },
        );
      }
    }

    console.error("CANCEL ORDER ERROR:", error);

    return NextResponse.json(
      { message: "Failed to cancel order" },
      { status: 500 },
    );
  }
}
