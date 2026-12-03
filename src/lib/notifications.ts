import { prisma } from "@/lib/prisma";

interface CreateNotificationParams {
  businessId: string;
  type:
    | "NEW_ORDER"
    | "NEW_RESERVATION"
    | "RESERVATION_CANCELLED"
    | "ORDER_CANCELLED";
  title: string;
  message: string;
  link?: string;
}

export async function createNotification({
  businessId,
  type,
  title,
  message,
  link,
}: CreateNotificationParams) {
  return await prisma.notification.create({
    data: {
      businessId,
      type,
      title,
      message,
      link,
    },
  });
}
