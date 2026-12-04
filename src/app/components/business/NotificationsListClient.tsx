"use client";

import { useRouter } from "next/navigation";
import { Bell, ShoppingBag, CalendarDays, Check } from "lucide-react";

import { markNotificationAsRead } from "@/actions/NotificationAction";

import { useState } from "react";

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  link: string | null;
  isRead: boolean;
  createdAt: Date;
}

export default function NotificationList({
  notifications: initialNotifications,
}: {
  notifications: Notification[];
}) {
  const router = useRouter();

  const [notifications, setNotifications] = useState(initialNotifications);

  async function handleNotificationClick(notification: Notification) {
    if (!notification.isRead) {
      const result = await markNotificationAsRead(notification.id);

      if (result.success) {
        setNotifications((prev) =>
          prev.map((item) =>
            item.id === notification.id ? { ...item, isRead: true } : item,
          ),
        );
      }
    }

    if (notification.link) {
      router.push(notification.link);
    }

    router.refresh();
  }

  function getIcon(type: string) {
    switch (type) {
      case "NEW_ORDER":
      case "ORDER_CANCELLED":
        return <ShoppingBag className="h-5 w-5 text-blue-600" />;

      case "NEW_RESERVATION":
      case "RESERVATION_CANCELLED":
        return <CalendarDays className="h-5 w-5 text-green-600" />;

      default:
        return <Bell className="h-5 w-5 text-gray-500" />;
    }
  }

  return (
    <div className="rounded-xl border bg-white">
      {notifications.length === 0 ? (
        <div className="p-12 text-center">
          <Bell className="mx-auto mb-3 h-10 w-10 text-gray-300" />

          <h3 className="font-semibold">No notifications yet</h3>

          <p className="text-sm text-gray-500">
            New orders and reservations will appear here.
          </p>
        </div>
      ) : (
        notifications.map((notification) => (
          <button
            key={notification.id}
            onClick={() => handleNotificationClick(notification)}
            className={`flex w-full items-start gap-4 border-b p-5 text-left transition hover:bg-gray-50 ${
              !notification.isRead ? "bg-blue-50/60" : ""
            }`}
          >
            <div className="rounded-full bg-gray-100 p-3">
              {getIcon(notification.type)}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold text-gray-900">
                  {notification.title}
                </h3>

                {!notification.isRead && (
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-blue-600" />
                )}
              </div>

              <p className="mt-1 text-sm text-gray-600">
                {notification.message}
              </p>

              <p className="mt-2 text-xs text-gray-400">
                {new Date(notification.createdAt).toLocaleString()}
              </p>
            </div>

            {notification.isRead && (
              <Check className="h-4 w-4 text-green-600" />
            )}
          </button>
        ))
      )}
    </div>
  );
}
