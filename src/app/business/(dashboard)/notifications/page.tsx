import { Suspense } from "react";
import { connection } from "next/server";

import { getBusinessNotifications } from "@/actions/NotificationAction";
import NotificationsListClient from "@/app/components/business/NotificationsListClient";

export default function NotificationsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6">
          <div className="mb-6 h-8 w-48 animate-pulse rounded bg-gray-200" />
          <div className="h-40 animate-pulse rounded bg-gray-100" />
        </div>
      }
    >
      <NotificationsContent />
    </Suspense>
  );
}

async function NotificationsContent() {
  await connection();

  const notifications = await getBusinessNotifications();

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Notifications</h1>

        <p className="text-sm text-gray-500">
          Stay updated with your orders and reservations.
        </p>
      </div>

      <NotificationsListClient notifications={notifications} />
    </div>
  );
}
