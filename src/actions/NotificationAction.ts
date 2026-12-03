"use server";

import { prisma } from "@/lib/prisma";
import { getCurrentBusiness } from "@/lib/getCurrentUser";
import { revalidatePath } from "next/cache";

export async function getUnreadNotificationCount() {
  const business = await getCurrentBusiness();
  if (!business) return 0;

  return prisma.notification.count({
    where: {
      businessId: business.id,
      isRead: false,
    },
  });
}

export async function getBusinessNotifications() {
  const business = await getCurrentBusiness();
  if (!business) {
    return { success: false, notifications: [], unreadCount: 0 };
  }

  const [notifications, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: { businessId: business.id },
      orderBy: { createdAt: "desc" },
      take: 25,
    }),
    prisma.notification.count({
      where: { businessId: business.id, isRead: false },
    }),
  ]);

  return { success: true, notifications, unreadCount };
}

export async function markNotificationAsRead(notificationId: string) {
  const business = await getCurrentBusiness();
  if (!business || !notificationId) {
    return { success: false };
  }

  await prisma.notification.updateMany({
    where: {
      id: notificationId,
      businessId: business.id,
    },
    data: { isRead: true },
  });

  revalidatePath("/business/notifications");
  return { success: true };
}

export async function markAllNotificationsAsRead() {
  const business = await getCurrentBusiness();
  if (!business) {
    return { success: false };
  }

  await prisma.notification.updateMany({
    where: {
      businessId: business.id,
      isRead: false,
    },
    data: { isRead: true },
  });

  revalidatePath("/business/notifications");
  return { success: true };
}
