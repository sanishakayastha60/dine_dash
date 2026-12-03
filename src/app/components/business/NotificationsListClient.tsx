"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "@/actions/NotificationAction";

interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

export default function NotificationsListClient({
  initialNotifications,
}: {
  initialNotifications: NotificationItem[];
}) {
  const router = useRouter();
  const [items, setItems] = useState(initialNotifications);

  const unreadCount = items.filter((n) => !n.isRead).length;

  const handleOpen = async (item: NotificationItem) => {
    if (!item.isRead) {
      await markNotificationAsRead(item.id);
      setItems((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n)),
      );
      router.refresh();
    }

    if (item.link) {
      router.push(item.link);
    }
  };

  const handleMarkAll = async () => {
    await markAllNotificationsAsRead();
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    router.refresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
          <p className="text-sm text-gray-500">
            Recent customer orders, reservations, and updates.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAll}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
          >
            Mark all as read ({unreadCount})
          </button>
        )}
      </div>

      <div className="divide-y rounded-xl border bg-white shadow-sm">
        {items.length === 0 ? (
          <div className="p-8 text-center text-sm text-gray-500">
            No notifications yet.
          </div>
        ) : (
          items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleOpen(item)}
              className={`w-full text-left px-5 py-4 hover:bg-gray-50 transition-colors flex items-start justify-between gap-4 cursor-pointer ${
                !item.isRead ? "bg-green-50/50" : ""
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-medium text-gray-900">{item.title}</p>
                  {!item.isRead && (
                    <span className="inline-block h-2 w-2 rounded-full bg-green-600" />
                  )}
                </div>
                <p className="mt-1 text-sm text-gray-600">{item.message}</p>
              </div>

              <span className="shrink-0 text-xs text-gray-400">
                {new Date(item.createdAt).toLocaleString()}
              </span>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
