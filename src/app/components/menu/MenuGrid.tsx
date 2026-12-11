"use client";

import { useMemo, useState } from "react";
import AvailabilityToggle from "./AvailabilityToggle";
import { getMenuItems } from "@/actions/MenuItemAction";

type MenuResult = Awaited<ReturnType<typeof getMenuItems>>;

type MenuItem = {
  id: string;
  name: string;
  description: string | null;
  price: string;
  estimatedTime: number;
  menuSection: string;
  imageUrl: string | null;
  isAvailable: boolean;
  category: {
    id: string;
    name: string;
  };
};

export default function MenuGrid({ menuItems }: { menuItems: MenuItem[] }) {
  const [search, setSearch] = useState("");

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const query = search.toLowerCase();

      return (
        item.name.toLowerCase().includes(query) ||
        item.category.name.toLowerCase().includes(query) ||
        item.menuSection.toLowerCase().includes(query)
      );
    });
  }, [menuItems, search]);

  return (
    <div className="space-y-6">
      {" "}
      {/* Search */}{" "}
      <div className="relative">
        {" "}
        <input
          type="search"
          placeholder="Search menu items..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full border border-[#dcd8cc] bg-white px-4 py-3 text-sm font-medium text-[#292D23] shadow-sm outline-none transition-all placeholder:text-gray-400 focus:border-[#788653] focus:ring-1 focus:ring-[#788653]"
        />{" "}
      </div>
      {/* Menu Cards */}
      {filteredItems.length === 0 ? (
        <div className="border border-[#dcd8cc] bg-white p-10 text-center shadow-sm">
          <p className="text-lg font-bold text-[#292D23]">
            No menu items found
          </p>
          <p className="mt-2 text-sm text-gray-500">
            Try searching with a different name or category.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="group relative w-full overflow-hidden bg-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[0_8px_25px_rgba(0,0,0,0.12)]"
            >
              {/* Animated Border Accents */}
              <span className="absolute left-0 top-0 z-20 h-[2px] w-0 bg-[#788653] transition-all duration-300 group-hover:w-full" />

              <span className="absolute right-0 top-0 z-20 h-0 w-[2px] bg-[#788653] transition-all delay-300 duration-300 group-hover:h-full" />

              <span className="absolute bottom-0 right-0 z-20 h-[2px] w-0 bg-[#788653] transition-all delay-500 duration-300 group-hover:w-full" />

              <span className="absolute bottom-0 left-0 z-20 h-0 w-[2px] bg-[#788653] transition-all delay-700 duration-300 group-hover:h-full" />

              {/* Image */}
              <div className="relative h-48 overflow-hidden bg-gray-100">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-[#E3DFD3] text-sm font-medium text-gray-500">
                    No Image Available
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />

                {/* Availability Badge */}
                <span
                  className={`absolute bottom-3 left-3 rounded-md px-3 py-1 text-xs font-bold shadow-sm ${
                    item.isAvailable
                      ? "bg-white/95 text-[#788653]"
                      : "bg-white/95 text-red-600"
                  }`}
                >
                  {item.isAvailable ? "Available" : "Unavailable"}
                </span>

                {/* Category Badge */}
                <span className="absolute right-3 top-3 rounded-md bg-[#292D23]/90 px-3 py-1 text-xs font-bold text-white shadow-sm">
                  {item.category.name}
                </span>
              </div>

              {/* Details */}
              <div className="p-4">
                <div>
                  <h3 className="text-lg font-bold leading-tight tracking-tight text-gray-900">
                    {item.name}
                  </h3>

                  <p className="mt-2 text-xs font-bold uppercase tracking-wider text-[#788653]">
                    {item.menuSection}
                  </p>
                </div>

                <p className="mt-2 min-h-[40px] line-clamp-2 text-sm font-medium leading-5 text-gray-500">
                  {item.description ||
                    "Delicious food prepared fresh for your customers."}
                </p>

                <div className="my-4 border-t border-gray-200" />

                {/* Price and Preparation Time */}
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      Price
                    </p>

                    <p className="text-xl font-extrabold tracking-tight text-gray-900">
                      Rs. {item.price}
                    </p>

                    <p className="mt-1 text-xs font-medium text-gray-500">
                      {item.estimatedTime} min preparation
                    </p>
                  </div>

                  {/* Availability Toggle */}
                  <AvailabilityToggle
                    menuItemId={item.id}
                    initialAvailable={item.isAvailable}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
