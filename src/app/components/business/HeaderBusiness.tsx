"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

import {
  Search,
  Bell,
  ChevronDown,
  LogOut,
  Settings,
  User,
  Store,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { signOut } from "next-auth/react";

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

  const [search, setSearch] = useState("");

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
        {/* Page title */}
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight text-gray-900">
            {pageName}
          </h1>

          <p className="hidden text-xs text-gray-500 sm:block">
            Manage your {businessName} business
          </p>
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-3">
          {/* Search */}
          <form
            onSubmit={handleSearch}
            className="relative hidden w-56 md:block lg:w-72"
          >
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

            <Input
              placeholder="Search anything..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 border-gray-200 bg-gray-50 pl-10 focus-visible:bg-white"
            />
          </form>

          {/* Notifications */}
          <Button
            variant="outline"
            size="icon"
            className="relative h-10 w-10"
            onClick={() => router.push("/business/notifications")}
            aria-label="Notifications"
          >
            <Bell className="h-[18px] w-[18px]" />

            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
          </Button>

          {/* User dropdown */}

          <DropdownMenu>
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

            <DropdownMenuContent align="end" className="w-60">
              <div className="px-2 py-2">
                <p className="text-sm font-medium">{userName}</p>
                <p className="truncate text-xs text-gray-500">{userEmail}</p>
              </div>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                onClick={() => router.push("/business/profile")}
              >
                <Store className="mr-2 h-4 w-4" />
                Business Profile
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() => router.push("/business/account")}
              >
                <User className="mr-2 h-4 w-4" />
                My Account
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() => router.push("/business/settings")}
              >
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                className="text-red-600"
                onClick={() => signOut({ callbackUrl: "/login" })}
              >
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
