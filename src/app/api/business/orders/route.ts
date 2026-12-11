import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { connection } from "next/server";

export async function GET() {
  await connection();
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "BUSINESS") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const business = await prisma.businessInfo.findUnique({
      where: {
        userId: user.id,
      },
      select: {
        id: true,
        name: true,
      },
    });

    if (!business) {
      return NextResponse.json(
        { message: "Business not found" },
        { status: 404 },
      );
    }

    const orders = await prisma.businessOrder.findMany({
      where: {
        businessId: business.id,
      },
      select: {
        id: true,
        tokenNumber: true,
        status: true,
        fulfillmentType: true,
        totalAmount: true,
        createdAt: true,

        order: {
          select: {
            id: true,
            orderNumber: true,
            customerName: true,
            customerPhone: true,
            paymentMethod: true,
            paymentStatus: true,
            createdAt: true,
          },
        },

        orderItem: {
          select: {
            id: true,
            menuItemId: true,
            menuItemName: true,
            quantity: true,
            price: true,
          },
        },
      },

      orderBy: {
        createdAt: "desc",
      },
    });

    const formattedOrders = orders.map((order) => ({
      ...order,
      items: order.orderItem,
    }));

    return NextResponse.json({
      success: true,
      business,
      totalOrders: orders.length,
      orders: formattedOrders,
    });
  } catch (error) {
    console.error("GET BUSINESS ORDERS ERROR:", error);

    return NextResponse.json(
      { message: "Failed to fetch business orders" },
      { status: 500 },
    );
  }
}
