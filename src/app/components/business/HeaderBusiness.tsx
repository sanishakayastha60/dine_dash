"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Bell, ChevronDown, LogOut, Settings, User, Store } from "lucide-react";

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
import { getUnreadNotificationCount } from "@/actions/NotificationAction";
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
  const [search, setSearch] = useState("");
  const today = new Date();
  const formattedDate = today.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  useEffect(() => {
    let active = true;

    const fetchUnread = async () => {
      try {
        const count = await getUnreadNotificationCount();

        if (active) setUnreadCount(count);
      } catch (error) {
        console.error("Failed to fetch unread notifications:", error);
      }
    };

    fetchUnread();
    const interval = setInterval(fetchUnread, 15000); // Refresh every 15s

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [pathname]);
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
          <Button
            variant="outline"
            size="icon"
            className="relative h-10 w-10"
            onClick={() => router.push("/business/notifications")}
            aria-label={
              unreadCount > 0
                ? `Notifications (${unreadCount} unread)`
                : "Notifications"
            }
          >
            <Bell className="h-[18px] w-[18px]" />
            {unreadCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-semibold text-white">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </Button>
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
