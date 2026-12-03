import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentBusiness } from "@/lib/getCurrentUser";
import { prisma } from "@/lib/prisma";
import NotificationsListClient from "@/app/components/business/NotificationsListClient";

export default async function BusinessNotificationsPage() {
  await connection();
  const business = await getCurrentBusiness();

  if (!business) {
    redirect("/business/login");
  }

  const notifications = await prisma.notification.findMany({
    where: { businessId: business.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const serialized = notifications.map((n) => ({
    ...n,
    createdAt: n.createdAt.toISOString(),
  }));

  return (
    <div className="max-w-4xl mx-auto">
      <NotificationsListClient initialNotifications={serialized} />
    </div>
  );
}
