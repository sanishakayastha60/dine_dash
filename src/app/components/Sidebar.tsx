"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

import MenuOpenSharpIcon from "@mui/icons-material/MenuOpenSharp";
import MenuOutlinedIcon from "@mui/icons-material/MenuOutlined";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import MicrowaveOutlinedIcon from "@mui/icons-material/MicrowaveOutlined";
import MenuBookOutlinedIcon from "@mui/icons-material/MenuBookOutlined";
import FoodBankOutlinedIcon from "@mui/icons-material/FoodBankOutlined";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import DateRangeOutlinedIcon from "@mui/icons-material/DateRangeOutlined";
import CommentOutlinedIcon from "@mui/icons-material/CommentOutlined";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import PublicIcon from "@mui/icons-material/Public";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";

const menuItems = [
  { name: "Dashboard", href: "/business", icon: DashboardOutlinedIcon },
  {
    name: "Restaurant Profile",
    href: "/business/profile",
    icon: MicrowaveOutlinedIcon,
  },
  {
    name: "Menu Management",
    href: "/business/menu",
    icon: MenuBookOutlinedIcon,
  },
  {
    name: "Food Categories",
    href: "/business/categories",
    icon: FoodBankOutlinedIcon,
  },
  {
    name: "Pickup Orders",
    href: "/business/orders",
    icon: AssignmentOutlinedIcon,
  },
  {
    name: "Reservations",
    href: "/business/reservations",
    icon: DateRangeOutlinedIcon,
  },
  {
    name: "Customer Reviews",
    href: "/business/reviews",
    icon: CommentOutlinedIcon,
  },
  { name: "Settings", href: "/business/settings", icon: SettingsOutlinedIcon },
];

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const pathname = usePathname();

  const closeMobileSidebar = () => {
    setMobileOpen(false);
  };

  return (
    <div className="shadow-sm">
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Open navigation menu"
        aria-expanded={mobileOpen}
        className="fixed top-4 left-4 z-50 flex md:hidden items-center justify-center
        w-10 h-10 rounded-lg bg-[#872408] text-[#F3E8C8] shadow-md"
      >
        <MenuOutlinedIcon />
      </button>
      {mobileOpen && (
        <div
          onClick={closeMobileSidebar}
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          aria-hidden="true"
        />
      )}
      <aside
        className={`
          fixed md:sticky top-0 left-0 z-50
          h-dvh shrink-0 flex flex-col
          bg-white shadow-sm
          transition-all duration-300 ease-in-out
          w-[260px]
          ${isOpen ? "md:w-[260px]" : "md:w-[72px]"}
          ${mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
        `}
      >
        <div className="shrink-0 px-2 pb-4 pt-3">
          <div className="flex items-center justify-between p-2">
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className={`group w-full flex items-center font-bold text-xl text-[#872408] ${isOpen ? "justify-start" : "justify-center"}`}
            >
              <span className="md:hidden w-full text-start">
                <span className="font-light text-[#292D23]">Dine</span>
                <span className="font-medium text-[#788653] italic">Dash</span>
              </span>
              <span className="hidden md:flex items-center justify-center">
                {isOpen ? (
                  <>
                    <span className="font-light text-[#292D23]">Dine</span>
                    <span className="font-medium text-[#788653] italic">
                      Dash
                    </span>
                  </>
                ) : (
                  <>
                    <span className="group-hover:hidden text-emerald-700">
                      D
                    </span>
                    <span className="hidden group-hover:flex items-center justify-center">
                      <MenuOutlinedIcon
                        sx={{ fontSize: 26 }}
                        className="text-emerald-700"
                      />
                    </span>
                  </>
                )}
              </span>
            </button>

            {isOpen && (
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Collapse sidebar"
                className="hidden md:flex items-center gap-3 rounded-lg
   text-emerald-700"
              >
                <MenuOpenSharpIcon />
              </button>
            )}

            <button
              type="button"
              onClick={closeMobileSidebar}
              className="md:hidden"
              aria-label="Close mobile sidebar"
            >
              <MenuOpenSharpIcon />
            </button>
          </div>

          <div className="w-full h-1 rounded bg-gray-200 mt-2" />
        </div>

        <nav className="flex-1 overflow-y-auto px-0 pb-4">
          <ul>
            {menuItems.map((item) => {
              const Icon = item.icon;

              const isActive =
                pathname === item.href ||
                (item.href !== "/business" &&
                  pathname.startsWith(item.href + "/"));

              return (
                <li key={item.href} className="pt-2">
                  <Link
                    href={item.href}
                    onClick={closeMobileSidebar}
                    title={!isOpen ? item.name : undefined}
                    className={`
                      flex items-center gap-3
                      min-h-11 rounded-lg mx-2 px-3
                      transition-colors duration-200
                      ${
                        isActive
                          ? "bg-emerald-700 text-white shadow-sm"
                          : "text-[#000033] hover:bg-green-500/10"
                      }
                      md:${!isOpen ? "justify-center" : "justify-start"}
                    `}
                  >
                    <Icon sx={{ fontSize: 22, flexShrink: 0 }} />

                    <span
                      className={`
                        text-sm font-medium whitespace-nowrap
                        md:${isOpen ? "inline" : "hidden"}
                      `}
                    >
                      {item.name}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="shrink-0 border-t border-[#C9C1B0] pb-2 pt-2">
          <Link
            href="/"
            onClick={closeMobileSidebar}
            title={!isOpen ? "Customer Site" : undefined}
            className={`
              flex items-center gap-3 rounded-lg mx-2 px-3 py-3
              text-[#000033] hover:bg-green-500/30
              transition-colors
              md:${!isOpen ? "justify-center" : "justify-start"}
            `}
          >
            <PublicIcon sx={{ fontSize: 22, flexShrink: 0 }} />

            <span
              className={`text-sm font-medium whitespace-nowrap md:${isOpen ? "inline" : "hidden"}`}
            >
              Customer Site
            </span>
          </Link>

          <button
            type="button"
            title={!isOpen ? "Logout" : undefined}
            onClick={() => signOut({ callbackUrl: "/business/login" })}
            className={` group
              w-full flex items-center gap-3 rounded-lg px-5 py-3
              text-[#872408] hover:bg-red-200
              transition-colors
              md:${!isOpen ? "justify-center" : "justify-start"}
            `}
          >
            <LogoutOutlinedIcon sx={{ fontSize: 22, flexShrink: 0 }} />

            <span
              className={`text-sm font-medium whitespace-nowrap md:${isOpen ? "inline" : "hidden"} group-hover:font-bold`}
            >
              Logout
            </span>
          </button>
        </div>
      </aside>
    </div>
  );
}
