import { getBusinessNotifications } from "@/actions/NotificationAction";
import NotificationsListClient from "@/app/components/business/NotificationsListClient";

export default async function NotificationsPage() {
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
