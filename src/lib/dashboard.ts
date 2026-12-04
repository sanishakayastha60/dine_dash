import { prisma } from "@/lib/prisma";

export async function getDashboardData(businessId: string) {
  const now = new Date();

  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);

  const todayEnd = new Date(now);
  todayEnd.setHours(23, 59, 59, 999);

  const weekStart = new Date(todayStart);
  weekStart.setDate(weekStart.getDate() - 6);

  const getDayStart = (date: Date) => {
    const result = new Date(date);
    result.setHours(0, 0, 0, 0);
    return result;
  };

  const [
    business,
    todayOrders,
    todayRevenue,
    preparingOrders,
    readyOrders,
    totalTables,
    todayReservations,
    recentOrders,
    weeklyOrders,
    topProducts,
  ] = await Promise.all([
    // Business information
    prisma.businessInfo.findUnique({
      where: { id: businessId },
      select: {
        id: true,
        name: true,
        businessType: true,
        allowPickup: true,
        allowDineIn: true,
      },
    }),

    // Today's orders
    prisma.businessOrder.count({
      where: {
        businessId,
        createdAt: {
          gte: todayStart,
          lte: todayEnd,
        },
        status: {
          notIn: ["CANCELLED", "REJECTED"],
        },
      },
    }),

    // Today's revenue
    prisma.businessOrder.aggregate({
      where: {
        businessId,
        createdAt: {
          gte: todayStart,
          lte: todayEnd,
        },
        status: "COMPLETED",
        order: {
          paymentStatus: "PAID",
        },
      },
      _sum: {
        totalAmount: true,
      },
    }),

    // Preparing pickup orders
    prisma.businessOrder.count({
      where: {
        businessId,
        fulfillmentType: "PICKUP",
        status: "PREPARING",
        createdAt: {
          gte: todayStart,
          lte: todayEnd,
        },
      },
    }),

    // Ready pickup orders
    prisma.businessOrder.count({
      where: {
        businessId,
        fulfillmentType: "PICKUP",
        status: "READY",
        createdAt: {
          gte: todayStart,
          lte: todayEnd,
        },
      },
    }),

    // Active tables
    prisma.businessTable.count({
      where: {
        businessId,
        isActive: true,
      },
    }),

    // Today's reservations
    prisma.reservation.findMany({
      where: {
        businessId,
        reservationDate: {
          gte: todayStart,
          lte: todayEnd,
        },
        status: {
          in: ["PENDING", "CONFIRMED"],
        },
      },
      orderBy: {
        reservationDate: "asc",
      },
      select: {
        id: true,
        bookingCode: true,
        customerName: true,
        customerPhone: true,
        guestCount: true,
        reservationDate: true,
        status: true,
        businessTable: {
          select: {
            tableNumber: true,
          },
        },
      },
    }),

    // Recent orders
    prisma.businessOrder.findMany({
      where: {
        businessId,
        createdAt: {
          gte: todayStart,
          lte: todayEnd,
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 8,
      select: {
        id: true,
        tokenNumber: true,
        totalAmount: true,
        status: true,
        fulfillmentType: true,
        createdAt: true,
        order: {
          select: {
            orderNumber: true,
            customerName: true,
            paymentStatus: true,
          },
        },
      },
    }),

    // Last 7 days completed orders
    prisma.businessOrder.findMany({
      where: {
        businessId,
        createdAt: {
          gte: weekStart,
          lte: todayEnd,
        },
        status: "COMPLETED",
        order: {
          paymentStatus: "PAID",
        },
      },
      select: {
        totalAmount: true,
        createdAt: true,
      },
    }),

    // Top selling menu items today
    prisma.orderItem.groupBy({
      by: ["menuItemId", "menuItemName"],
      where: {
        businessOrder: {
          businessId,
          createdAt: {
            gte: todayStart,
            lte: todayEnd,
          },
          status: "COMPLETED",
          order: {
            paymentStatus: "PAID",
          },
        },
      },
      _sum: {
        quantity: true,
      },
      orderBy: {
        _sum: {
          quantity: "desc",
        },
      },
      take: 5,
    }),
  ]);

  if (!business) {
    throw new Error("Business not found");
  }

  // Revenue chart
  const revenueChart = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(todayStart);
    date.setDate(date.getDate() - (6 - index));

    return {
      date,
      day: date.toLocaleDateString("en-US", {
        weekday: "short",
      }),
      revenue: 0,
    };
  });

  for (const order of weeklyOrders) {
    const orderDay = getDayStart(order.createdAt);

    const chartDay = revenueChart.find(
      (item) => item.date.getTime() === orderDay.getTime(),
    );

    if (chartDay) {
      chartDay.revenue += Number(order.totalAmount);
    }
  }

  return {
    business,

    stats: {
      todayOrders,
      todayRevenue: Number(todayRevenue._sum.totalAmount ?? 0),
      preparingOrders,
      readyOrders,
      totalTables,
      reservationsToday: todayReservations.length,
    },

    recentOrders,
    todayReservations,
    revenueChart: revenueChart.map(({ day, revenue }) => ({
      day,
      revenue,
    })),

    topPicks: topProducts.map((product) => ({
      id: product.menuItemId ?? product.menuItemName,
      name: product.menuItemName,
      quantity: product._sum.quantity ?? 0,
    })),
  };
}
