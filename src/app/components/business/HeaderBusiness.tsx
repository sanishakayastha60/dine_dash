"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import {
  Bell,
  ChevronDown,
  LogOut,
  Settings,
  User,
  Store,
  CheckCheck,
  CalendarDays,
  ShoppingBag,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { signOut } from "next-auth/react";
import {
  getUnreadNotificationCount,
  getBusinessNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "@/actions/NotificationAction";
import SearchBar from "../search/SearchAccessible";

interface BusinessHeaderProps {
  businessName: string;
  userName: string;
  userEmail: string;
  userImage?: string | null;
}

export default function BusinessHeader({
  businessName,
  userName,
  userEmail,
  userImage,
}: BusinessHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const [notifications, setNotifications] = useState<
    Awaited<ReturnType<typeof getBusinessNotifications>>
  >([]);

  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [search, setSearch] = useState("");
  const today = new Date();
  const formattedDate = today.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  useEffect(() => {
    let active = true;

    const refreshNotifications = async () => {
      try {
        const [count, data] = await Promise.all([
          getUnreadNotificationCount(),
          getBusinessNotifications(),
        ]);

        if (active) {
          setUnreadCount(count);
          setNotifications(data);
        }
      } catch (error) {
        console.error("REFRESH NOTIFICATIONS:", error);
      }
    };

    refreshNotifications();

    const interval = setInterval(refreshNotifications, 15000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [pathname]);
  const fetchNotifications = async () => {
    setLoadingNotifications(true);

    try {
      const [data, count] = await Promise.all([
        getBusinessNotifications(),
        getUnreadNotificationCount(),
      ]);

      setNotifications(data);
      setUnreadCount(count);
    } catch (error) {
      console.error("FETCH NOTIFICATIONS:", error);
    } finally {
      setLoadingNotifications(false);
    }
  };

  const handleNotificationClick = async (id: string) => {
    const result = await markNotificationAsRead(id);

    if (result.success) {
      setNotifications((previous) =>
        previous.map((notification) =>
          notification.id === id
            ? { ...notification, isRead: true }
            : notification,
        ),
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    }
  };

  const handleMarkAllRead = async () => {
    const result = await markAllNotificationsAsRead();

    if (result.success) {
      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          isRead: true,
        })),
      );

      setUnreadCount(0);
    }
  };

  const pageName =
    pathname
      .split("/")
      .filter(Boolean)
      .pop()
      ?.replace(/-/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase()) || "Dashboard";

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!search.trim()) return;

    router.push(`/business/search?q=${encodeURIComponent(search.trim())}`);
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-white">
      <div className="flex h-[76px] items-center justify-between gap-4 px-5 md:px-8">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight text-gray-900">
            {formattedDate}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <SearchBar />

          <div className="relative">
            <Button
              variant="outline"
              size="icon"
              className="relative h-10 w-10"
              onClick={() => {
                const open = !notificationsOpen;
                setNotificationsOpen(open);

                if (open) fetchNotifications();
              }}
            >
              <Bell className="h-[18px] w-[18px]" />

              {unreadCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-semibold text-white">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </Button>

            {notificationsOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setNotificationsOpen(false)}
                />

                <div className="absolute right-0 top-12 z-50 w-[360px] max-w-[calc(100vw-24px)] overflow-hidden rounded-xl border bg-white shadow-xl">
                  {/* Header */}
                  <div className="flex items-center justify-between border-b p-4">
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        Notifications
                      </h3>
                      <p className="text-xs text-gray-500">
                        {unreadCount} unread
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {unreadCount > 0 && (
                        <button
                          onClick={handleMarkAllRead}
                          className="text-xs font-medium text-green-600"
                        >
                          <CheckCheck className="mr-1 inline h-4 w-4" />
                          Mark all read
                        </button>
                      )}

                      <button onClick={() => setNotificationsOpen(false)}>
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="max-h-[420px] overflow-y-auto">
                    {loadingNotifications ? (
                      <p className="py-10 text-center text-sm text-gray-500">
                        Loading notifications...
                      </p>
                    ) : notifications.length === 0 ? (
                      <div className="py-10 text-center">
                        <Bell className="mx-auto mb-2 h-8 w-8 text-gray-300" />
                        <p className="text-sm font-medium text-gray-600">
                          No notifications yet
                        </p>
                        <p className="text-xs text-gray-400">
                          New orders and reservations will appear here.
                        </p>
                      </div>
                    ) : (
                      notifications.map((notification) => (
                        <div
                          key={notification.id}
                          className={`flex gap-3 border-b p-4 ${
                            !notification.isRead ? "bg-green-50" : "bg-white"
                          }`}
                        >
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100">
                            {notification.type === "NEW_ORDER" ? (
                              <ShoppingBag className="h-5 w-5 text-blue-600" />
                            ) : (
                              <CalendarDays className="h-5 w-5 text-green-600" />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-gray-900">
                              {notification.title}
                            </p>

                            <p className="mt-1 text-xs text-gray-600">
                              {notification.message}
                            </p>

                            <p className="mt-2 text-[11px] text-gray-400">
                              {new Date(
                                notification.createdAt,
                              ).toLocaleString()}
                            </p>

                            <div className="mt-2 flex gap-3">
                              {!notification.isRead && (
                                <button
                                  onClick={() =>
                                    handleNotificationClick(notification.id)
                                  }
                                  className="text-xs font-medium text-green-600"
                                >
                                  Mark as read
                                </button>
                              )}

                              <button
                                onClick={() => {
                                  setNotificationsOpen(false);
                                  router.push(
                                    notification.link || "/business/orders",
                                  );
                                }}
                                className="text-xs font-medium text-blue-600"
                              >
                                View details
                              </button>
                            </div>
                          </div>

                          {!notification.isRead && (
                            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-green-600" />
                          )}
                        </div>
                      ))
                    )}
                  </div>

                  {/* Footer */}
                  <div className="border-t p-3 text-center">
                    <button
                      onClick={fetchNotifications}
                      className="text-xs font-medium text-green-600"
                    >
                      Refresh
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          <div>
            {menuOpen && (
              <div
                className="fixed inset-0 z-40 bg-black/10 backdrop-blur-[3px]"
                onClick={() => setMenuOpen(false)}
              />
            )}
            <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
              <DropdownMenuTrigger className="flex h-11 items-center gap-2 rounded-lg px-2 outline-none hover:bg-gray-100">
                <Avatar className="h-9 w-9">
                  <AvatarImage src={userImage || ""} />

                  <AvatarFallback className="bg-green-100 font-semibold text-green-700">
                    {userName
                      .split(" ")
                      .map((word) => word[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </AvatarFallback>
                </Avatar>

                <div className="hidden text-left sm:block">
                  <p className="max-w-28 truncate text-sm font-medium">
                    {userName}
                  </p>

                  <p className="max-w-28 truncate text-xs text-gray-500">
                    {businessName}
                  </p>
                </div>

                <ChevronDown className="hidden h-4 w-4 text-gray-400 sm:block" />
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="end"
                className="w-60 p-2 flex flex-col"
              >
                <div className="px-2 py-2">
                  <p className="text-sm font-medium italic tracking-tight text-center">
                    {userName}
                  </p>
                  <p className="truncate text-xs text-gray-500">{userEmail}</p>
                </div>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  onClick={() => router.push("/business/profile")}
                  className="p-2 hover:bg-gray-100 hover:shadow-sm shadow-green-500/20"
                >
                  <Store className="mr-2 h-4 w-4" />
                  Business Profile
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() => router.push("/business/account")}
                  className="p-2 hover:bg-gray-100 hover:shadow-sm shadow-green-500/20"
                >
                  <User className="mr-2 h-4 w-4" />
                  My Account
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() => router.push("/business/settings")}
                  className="p-2 hover:bg-gray-100 hover:shadow-sm shadow-green-500/20"
                >
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  className="text-red-600 hover:font-bold"
                  onClick={() => signOut({ callbackUrl: "/business/login" })}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
}
