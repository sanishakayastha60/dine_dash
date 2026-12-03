"use server";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/getCurrentUser";

export async function getUnreadNotificationCount() {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "BUSINESS") {
      return 0;
    }

    const business = await prisma.businessInfo.findUnique({
      where: {
        userId: user.id,
      },
      select: {
        id: true,
      },
    });

    if (!business) return 0;

    const count = await prisma.notification.count({
      where: {
        businessId: business.id,
        isRead: false,
      },
    });

    return count;
  } catch (error) {
    console.error("GET UNREAD NOTIFICATION COUNT:", error);
    return 0;
  }
}

export async function getBusinessNotifications() {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "BUSINESS") {
      return [];
    }

    const business = await prisma.businessInfo.findUnique({
      where: {
        userId: user.id,
      },
      select: {
        id: true,
      },
    });

    if (!business) return [];

    return await prisma.notification.findMany({
      where: {
        businessId: business.id,
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 50,
    });
  } catch (error) {
    console.error("GET BUSINESS NOTIFICATIONS:", error);
    return [];
  }
}

export async function markNotificationAsRead(notificationId: string) {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "BUSINESS") {
      return { success: false, message: "Unauthorized" };
    }

    const business = await prisma.businessInfo.findUnique({
      where: {
        userId: user.id,
      },
      select: {
        id: true,
      },
    });

    if (!business) {
      return { success: false, message: "Business not found" };
    }

    const result = await prisma.notification.updateMany({
      where: {
        id: notificationId,
        businessId: business.id,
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
    console.error("MARK NOTIFICATION AS READ:", error);
    return { success: false, message: "Something went wrong" };
  }
}

export async function markAllNotificationsAsRead() {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "BUSINESS") {
      return { success: false, message: "Unauthorized" };
    }

    const business = await prisma.businessInfo.findUnique({
      where: {
        userId: user.id,
      },
      select: {
        id: true,
      },
    });

    if (!business) {
      return { success: false, message: "Business not found" };
    }

    await prisma.notification.updateMany({
      where: {
        businessId: business.id,
        isRead: false,
      },
      data: {
        isRead: true,
      },
    });

    return { success: true, message: "All notifications marked as read" };
  } catch (error) {
    console.error("MARK ALL NOTIFICATIONS AS READ:", error);

    return {
      success: false,
      message: "Something went wrong",
    };
  }
}
