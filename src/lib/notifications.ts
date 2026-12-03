import { prisma } from "@/lib/prisma";
import { NotificationType } from "@/generated/prisma/client";

type CreateBusinessNotificationInput = {
  businessId: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
};

export async function createBusinessNotification({
  businessId,
  type,
  title,
  message,
  link,
}: CreateBusinessNotificationInput) {
  return prisma.notification.create({
    data: {
      businessId,
      type,
      title,
      message,
      link: link ?? null,
    },
  });
}
