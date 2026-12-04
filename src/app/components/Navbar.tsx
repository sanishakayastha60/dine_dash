"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import MenuIcon from "@mui/icons-material/Menu";
import {
  Bell,
  CheckCheck,
  CalendarDays,
  UserRound,
  LogOut,
  ChevronDown,
} from "lucide-react";
import {
  getCustomerNotificationData,
  markCustomerNotificationAsRead,
  markAllCustomerNotificationsAsRead,
} from "@/actions/CustomerNotificationAction";
import { signOut } from "next-auth/react";
import { useCart, OrderType } from "@/context/CardContext";

type NavbarProps = {
  user: {
    id: string;
    name: string | null | undefined;
    email: string | null | undefined;
    image: string | null | undefined;
    role: "USER" | "BUSINESS" | "SUPERADMIN";
  } | null;
};
type OrderPreference = "DINE_IN" | "PICKUP" | "explore" | null;

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Explore Restaurants", href: "#restaurant" },
  { label: "Explore Food Items", href: "#fooditems" },
  { label: "My Orders", href: "/cart" },
  { label: "How It Works", href: "/how-it-works" },
];

export default function Navbar({ user }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [isCustomer, setIsCustomer] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileProfileOpen, setMobileProfileOpen] = useState(false);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [orderPreference, setOrderPreference] = useState<OrderPreference>(null);

  const [showPreferenceMenu, setShowPreferenceMenu] = useState(false);

  const [notifications, setNotifications] = useState<
    Awaited<ReturnType<typeof getCustomerNotificationData>>["notifications"]
  >([]);
  const { businesses, setOrderType } = useCart();

  useEffect(() => {
    const handleClickOutside = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleClickOutside);

    return () => {
      document.removeEventListener("pointerdown", handleClickOutside);
    };
  }, []);
  useEffect(() => {
    let active = true;

    const fetchNotifications = async () => {
      try {
        const data = await getCustomerNotificationData();

        if (!active) return;

        setIsCustomer(data.isCustomer);
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount);
      } catch (error) {
        console.error("FETCH CUSTOMER NOTIFICATIONS:", error);
      }
    };

    fetchNotifications();

    const interval = setInterval(fetchNotifications, 15000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);
  useEffect(() => {
    const loadPreference = () => {
      const savedType = sessionStorage.getItem("preferredOrderType");
      const selected = sessionStorage.getItem("orderPreferenceSelected");

      if (selected === "explore") {
        setOrderPreference("explore");
      } else if (savedType === "DINE_IN" || savedType === "PICKUP") {
        setOrderPreference(savedType);
      } else {
        setOrderPreference(null);
      }
    };

    loadPreference();

    window.addEventListener("orderPreferenceChanged", loadPreference);

    return () => {
      window.removeEventListener("orderPreferenceChanged", loadPreference);
    };
  }, []);
  const closeMenus = () => {
    setIsMenuOpen(false);
    setIsOpen(false);
  };
  const handleNotificationClick = async (id: string) => {
    const result = await markCustomerNotificationAsRead(id);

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
    const result = await markAllCustomerNotificationsAsRead();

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
  const changeOrderPreference = (type: OrderPreference) => {
    if (type === "explore") {
      sessionStorage.removeItem("preferredOrderType");
      sessionStorage.setItem("orderPreferenceSelected", "explore");
    } else if (type) {
      sessionStorage.setItem("preferredOrderType", type);
      sessionStorage.setItem("orderPreferenceSelected", "yes");
      businesses.forEach((business) => {
        setOrderType(business.businessId, type);
      });
    }

    setOrderPreference(type);

    window.dispatchEvent(new Event("orderPreferenceChanged"));

    setShowPreferenceMenu(false);
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white shadow-sm backdrop-blur-md">
      <div className="mx-auto px-6">
        <div className="h-20 flex items-center justify-between ">
          <Link
            href="/"
            onClick={closeMenus}
            className="flex items-center pr-6 shrink-0 text-2xl tracking-tight"
          >
            <span className="font-light text-[#292D23]">Dine</span>
            <span className="font-medium text-[#788653] italic">Dash</span>
          </Link>

          <div
            ref={menuRef}
            className="hidden w-full md:flex items-center justify-end gap-6"
          >
            <div
              className={`flex items-center bg-[#F7F7F5] px-4 py-2 border border-black transition-all duration-600 ${
                isSearchFocused ? "flex-1" : "w-78"
              } hover:border-[#788653]`}
            >
              <SearchIcon
                sx={{
                  fontSize: 20,
                  color: isSearchFocused ? "#788653" : "#6b7280",
                  transition: "color 0.4s ease",
                  transform: isSearchFocused ? "scale(1.12)" : "scale(1)",
                  transitionProperty: "color, transform",
                  transitionDuration: "400ms",
                }}
              />
              <input
                type="search"
                placeholder="Search restaurants, food..."
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                className="bg-transparent outline-none px-2 w-78 text-sm text-gray-800 placeholder:text-gray-400"
              />
            </div>
            {/* Menu */}
            <div ref={menuRef} className="relative z-50">
              <button
                type="button"
                aria-expanded={isMenuOpen}
                aria-haspopup="true"
                className="group relative flex items-center text-[#292D23] hover:text-[#788653]"
                onClick={() => setIsMenuOpen((prev) => !prev)}
              >
                <span className="relative px-6 py-2.5 font-medium">
                  Menu
                  <svg
                    className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                    viewBox="0 0 100 45"
                    preserveAspectRatio="none"
                  >
                    <rect
                      x="1"
                      y="1"
                      width="98"
                      height="43"
                      rx="0"
                      fill="none"
                      stroke="#788653"
                      strokeWidth="1.5"
                      pathLength="100"
                      strokeDasharray="100"
                      className={
                        isMenuOpen
                          ? ""
                          : "transition-all duration-700 ease-in-out group-hover:[stroke-dashoffset:0]"
                      }
                      strokeDashoffset={isMenuOpen ? "0" : "100"}
                    />
                  </svg>
                </span>
              </button>
              <div
                className={`fixed left-0 top-20 z-40 w-full origin-top transition-all duration-300 ease-out ${
                  isMenuOpen
                    ? "opacity-100 translate-y-0 visible"
                    : "opacity-0 -translate-y-2 invisible pointer-events-none"
                }`}
              >
                <div className="w-full px-6 py-4 bg-white">
                  <div className="mx-auto flex flex-col items-start gap-4">
                    {navLinks.map((link, index) => (
                      <Link
                        href={link.href}
                        key={index}
                        onClick={closeMenus}
                        className="group flex w-full items-center justify-between px-3 py-2 text-[#292D23] transition-all hover:bg-[#F4F5EF] hover:pl-4 hover:text-[#788653]"
                      >
                        {link.label}
                      </Link>
                    ))}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setShowPreferenceMenu((prev) => !prev)}
                        className="flex items-center gap-2 border border-[#788653] px-4 py-2.5 text-sm font-semibold text-[#788653] hover:bg-[#F5F6F0] transition"
                      >
                        <span>
                          {orderPreference === "DINE_IN"
                            ? "🍽️"
                            : orderPreference === "PICKUP"
                              ? "🛍️"
                              : "👀"}
                        </span>

                        <span>
                          {orderPreference === "DINE_IN"
                            ? "Dine In"
                            : orderPreference === "PICKUP"
                              ? "Pickup"
                              : orderPreference === "explore"
                                ? "Just Exploring"
                                : "Choose Preference"}
                        </span>

                        <ChevronDown size={15} />
                      </button>

                      {showPreferenceMenu && (
                        <>
                          <div
                            className="fixed inset-0 z-[90]"
                            onClick={() => setShowPreferenceMenu(false)}
                          />

                          <div className="absolute left-0 top-full mt-2 z-[100] w-56 rounded-xl border border-gray-200 bg-white p-2 shadow-xl">
                            <p className="px-3 py-2 text-xs font-bold uppercase text-gray-400">
                              Change Order Preference
                            </p>

                            <button
                              onClick={() => changeOrderPreference("DINE_IN")}
                              className="w-full rounded-lg px-3 py-3 text-left text-sm hover:bg-[#F5F6F0]"
                            >
                              🍽️ Dine In
                              {orderPreference === "DINE_IN" && " ✓"}
                            </button>

                            <button
                              onClick={() => changeOrderPreference("PICKUP")}
                              className="w-full rounded-lg px-3 py-3 text-left text-sm hover:bg-[#F5F6F0]"
                            >
                              🛍️ Pickup
                              {orderPreference === "PICKUP" && " ✓"}
                            </button>

                            <button
                              onClick={() => changeOrderPreference("explore")}
                              className="w-full rounded-lg px-3 py-3 text-left text-sm hover:bg-[#F5F6F0]"
                            >
                              👀 Just Exploring
                              {orderPreference === "explore" && " ✓"}
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                    <div>
                      {isCustomer && (
                        <button
                          type="button"
                          onClick={() => setNotificationsOpen((prev) => !prev)}
                          className="relative flex h-10 w-10 items-center justify-center border border-gray-200 text-[#292D23] hover:border-[#788653] hover:text-[#788653]"
                          aria-label={`Notifications (${unreadCount} unread)`}
                        >
                          <Bell size={21} />

                          {unreadCount > 0 && (
                            <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                              {unreadCount > 99 ? "99+" : unreadCount}
                            </span>
                          )}
                        </button>
                      )}
                      <Link
                        href="/login"
                        className="group relative inline-flex items-center justify-center overflow-hidden bg-[#788653] px-6 py-2.5 font-medium text-white"
                      >
                        <span className="absolute inset-0 -translate-x-full bg-[#4C5B35] transition-transform duration-500 ease-in-out group-hover:translate-x-0" />

                        <span className="relative z-10">
                          Register your Business
                        </span>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setProfileOpen((prev) => !prev)}
                  className="flex items-center gap-2 rounded-full hover:bg-gray-100 p-1 transition"
                  aria-label="Open profile menu"
                  aria-expanded={profileOpen}
                >
                  {user.image ? (
                    <img
                      src={user.image}
                      alt={user.name || "User"}
                      width={42}
                      height={42}
                      className="rounded-full object-cover border-2 border-[#788653]"
                    />
                  ) : (
                    <div className="w-[42px] h-[42px] rounded-full bg-[#788653] text-white flex items-center justify-center font-semibold">
                      {user.name?.charAt(0).toUpperCase() || "U"}
                    </div>
                  )}

                  <ChevronDown size={16} />
                </button>
                {profileOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-[80]"
                      onClick={() => setProfileOpen(false)}
                    />

                    <div className="absolute right-0 top-14 z-[90] w-72 rounded-xl border border-gray-100 bg-white p-5 shadow-xl">
                      {/* User Information */}
                      <div className="flex items-center gap-3 border-b pb-4">
                        {user.image ? (
                          <img
                            src={user.image}
                            alt={user.name || "User"}
                            width={48}
                            height={48}
                            className="rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#788653] text-white font-semibold text-lg">
                            {user.name?.charAt(0).toUpperCase() || "U"}
                          </div>
                        )}

                        <div className="min-w-0">
                          <p className="truncate font-semibold text-gray-900">
                            {user.name || "User"}
                          </p>
                          <p className="truncate text-sm text-gray-500">
                            {user.email}
                          </p>
                        </div>
                      </div>

                      {/* Profile Options */}
                      <div className="pt-3">
                        <Link
                          href="/profile"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-100"
                        >
                          <UserRound size={18} />
                          My Profile
                        </Link>

                        <button
                          onClick={() => signOut({ callbackUrl: "/" })}
                          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
                        >
                          <LogOut size={18} />
                          Logout
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="group relative inline-flex items-center justify-center overflow-hidden bg-[#788653] px-6 py-2.5 font-medium text-white"
              >
                <span className="absolute inset-0 -translate-x-full bg-[#4C5B35] transition-transform duration-500 ease-in-out group-hover:translate-x-0" />

                <span className="relative z-10">Sign In</span>
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden text-gray-800"
            aria-label="Toggle navigation"
            aria-expanded={isOpen}
          >
            {isOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden absolute w-full pb-5 space-y-4 bg-white left-0">
            <div className="flex items-center bg-gray-100 mx-4 px-4 py-3">
              <SearchIcon className="text-gray-500" />
              <input
                type="text"
                placeholder="Search Restaurants, Foods..."
                className="bg-transparent outline-none px-2 w-full text-gray-800 "
              />
            </div>

            <div className="block text-gray-700 px-4">
              {navLinks.map((link, index) => (
                <Link
                  href={link.href}
                  key={index}
                  onClick={closeMenus}
                  className="group flex w-full items-center justify-between px-3 py-2 text-[#292D23] transition-all hover:bg-[#F4F5EF] hover:pl-4 hover:text-[#788653] border-b"
                >
                  {link.label}
                </Link>
              ))}
            </div>
            {isCustomer && (
              <button
                onClick={() => {
                  setNotificationsOpen(true);
                  setIsOpen(false);
                }}
                className="mx-4 flex w-[calc(100%-2rem)] items-center gap-3 border-b px-3 py-3 text-[#292D23]"
              >
                <Bell size={20} />
                Notifications
                {unreadCount > 0 && (
                  <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs text-white">
                    {unreadCount}
                  </span>
                )}
              </button>
            )}

            {/* Mobile User Profile */}
            {user ? (
              <div className="mx-4 border-t border-gray-100 pt-4">
                {/* Avatar and Name */}
                <button
                  onClick={() => setMobileProfileOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between rounded-lg p-3 hover:bg-gray-50"
                >
                  <div className="flex items-center gap-3">
                    {user.image ? (
                      <img
                        src={user.image}
                        alt={user.name || "User"}
                        width={45}
                        height={45}
                        className="rounded-full object-cover border-2 border-[#788653]"
                      />
                    ) : (
                      <div className="flex h-[45px] w-[45px] items-center justify-center rounded-full bg-[#788653] text-white font-semibold">
                        {user.name?.charAt(0).toUpperCase() || "U"}
                      </div>
                    )}

                    <div className="text-left">
                      <p className="font-semibold text-gray-900">
                        {user.name || "User"}
                      </p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                  </div>

                  <ChevronDown
                    size={20}
                    className={`transition-transform ${
                      mobileProfileOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {/* Expanded Profile Options */}
                {mobileProfileOpen && (
                  <div className="mt-2 space-y-2 rounded-lg bg-gray-50 p-3">
                    <Link
                      href="/profile"
                      onClick={() => {
                        setMobileProfileOpen(false);
                        setIsOpen(false);
                      }}
                      className="flex items-center gap-3 rounded-md px-3 py-3 text-sm text-gray-700 hover:bg-white"
                    >
                      <UserRound size={18} />
                      My Profile
                    </Link>

                    <button
                      onClick={() => signOut({ callbackUrl: "/" })}
                      className="flex w-full items-center gap-3 rounded-md px-3 py-3 text-sm font-medium text-red-600 hover:bg-red-50"
                    >
                      <LogOut size={18} />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="block text-center bg-[#788653] text-white py-3 mx-4"
              >
                Sign In
              </Link>
            )}
          </div>
        )}
      </div>
      {notificationsOpen && (
        <>
          {/* Background overlay */}
          <div
            className="fixed inset-0 z-[60] bg-black/30 backdrop-blur-[2px]"
            onClick={() => setNotificationsOpen(false)}
          />

          {/* Notification popup */}
          <div className="fixed right-4 top-24 z-[70] w-[380px] max-w-[calc(100vw-32px)] overflow-hidden rounded-xl border border-gray-100 bg-white shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between border-b p-4">
              <div>
                <h3 className="font-semibold text-gray-900">Notifications</h3>

                <p className="text-xs text-gray-500">
                  {unreadCount} unread notifications
                </p>
              </div>

              <div className="flex items-center gap-3">
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="text-xs font-medium text-[#788653]"
                  >
                    <CheckCheck className="mr-1 inline h-4 w-4" />
                    Mark all read
                  </button>
                )}

                <button
                  onClick={() => setNotificationsOpen(false)}
                  className="text-gray-500 hover:text-gray-900"
                  aria-label="Close notifications"
                >
                  <CloseIcon fontSize="small" />
                </button>
              </div>
            </div>

            {/* Notification list */}
            <div className="max-h-[420px] overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="py-12 text-center">
                  <Bell className="mx-auto mb-3 h-9 w-9 text-gray-300" />

                  <p className="text-sm font-medium text-gray-600">
                    No notifications yet
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    Your order updates will appear here.
                  </p>
                </div>
              ) : (
                notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`flex gap-3 border-b p-4 ${
                      !notification.isRead ? "bg-[#F4F6EF]" : "bg-white"
                    }`}
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E9EDDF]">
                      <CalendarDays className="h-5 w-5 text-[#788653]" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-gray-900">
                        {notification.title}
                      </p>

                      <p className="mt-1 text-xs leading-relaxed text-gray-600">
                        {notification.message}
                      </p>

                      <p className="mt-2 text-[11px] text-gray-400">
                        {new Date(notification.createdAt).toLocaleString()}
                      </p>

                      <div className="mt-3 flex gap-3">
                        {!notification.isRead && (
                          <button
                            onClick={() =>
                              handleNotificationClick(notification.id)
                            }
                            className="text-xs font-medium text-[#788653]"
                          >
                            Mark as read
                          </button>
                        )}

                        <Link
                          href={notification.link || "/orders"}
                          onClick={() => setNotificationsOpen(false)}
                          className="text-xs font-medium text-blue-600"
                        >
                          View order
                        </Link>
                      </div>
                    </div>

                    {!notification.isRead && (
                      <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#788653]" />
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </nav>
  );
}
