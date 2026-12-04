"use server";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/getCurrentUser";

export async function getCustomerNotifications() {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "USER") return [];

    return await prisma.customerNotification.findMany({
      where: {
        userId: user.id,
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 50,
    });
  } catch (error) {
    console.error("GET CUSTOMER NOTIFICATIONS:", error);
    return [];
  }
}

export async function getUnreadCustomerNotificationCount() {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "USER") return 0;

    return await prisma.customerNotification.count({
      where: {
        userId: user.id,
        isRead: false,
      },
    });
  } catch (error) {
    console.error("GET UNREAD CUSTOMER NOTIFICATIONS:", error);
    return 0;
  }
}

export async function markCustomerNotificationAsRead(notificationId: string) {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "USER") {
      return { success: false, message: "Unauthorized" };
    }

    const result = await prisma.customerNotification.updateMany({
      where: {
        id: notificationId,
        userId: user.id,
        isRead: false,
      },
      data: {
        isRead: true,
      },
    });

    return {
      success: result.count > 0,
      message:
        result.count > 0
          ? "Notification marked as read"
          : "Notification not found or already read",
    };
  } catch (error) {
    console.error("MARK CUSTOMER NOTIFICATION:", error);
    return { success: false, message: "Something went wrong" };
  }
}

export async function markAllCustomerNotificationsAsRead() {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "USER") {
      return { success: false, message: "Unauthorized" };
    }

    await prisma.customerNotification.updateMany({
      where: {
        userId: user.id,
        isRead: false,
      },
      data: {
        isRead: true,
      },
    });

    return { success: true };
  } catch (error) {
    console.error("MARK ALL CUSTOMER NOTIFICATIONS:", error);
    return { success: false, message: "Something went wrong" };
  }
}

export async function getCustomerNotificationData() {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "USER") {
      return {
        isCustomer: false,
        notifications: [],
        unreadCount: 0,
      };
    }

    const [notifications, unreadCount] = await Promise.all([
      prisma.customerNotification.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      prisma.customerNotification.count({
        where: {
          userId: user.id,
          isRead: false,
        },
      }),
    ]);

    return {
      isCustomer: true,
      notifications,
      unreadCount,
    };
  } catch (error) {
    console.error("CUSTOMER NOTIFICATION DATA:", error);

    return {
      isCustomer: false,
      notifications: [],
      unreadCount: 0,
    };
  }
}
