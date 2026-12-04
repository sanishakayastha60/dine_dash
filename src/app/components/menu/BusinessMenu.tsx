"use client";

import { useMemo, useState } from "react";
import FoodItemCard from "@/app/components/FoodItemCard";

interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string;
  menuSection: string;
}

interface Props {
  menuItems: MenuItem[];
  business: {
    id: string;
    name: string;
    allowDineIn: boolean;
    allowPickup: boolean;
  };
}

export default function BusinessMenu({ menuItems, business }: Props) {
  const [activeSection, setActiveSection] = useState("All Items");

  // Get unique menu sections
  const sections = useMemo(() => {
    return [
      "All Items",
      ...Array.from(
        new Set(menuItems.map((item) => item.menuSection).filter(Boolean)),
      ),
    ];
  }, [menuItems]);

  // Filter menu items
  const filteredItems = useMemo(() => {
    if (activeSection === "All Items") return menuItems;

    return menuItems.filter((item) => item.menuSection === activeSection);
  }, [activeSection, menuItems]);

  return (
    <section className="min-w-0 lg:col-span-3">
      {/* Heading */}
      <div className="mb-6">
        <h2 className="font-[var(--font-syne)] text-3xl font-extrabold text-[#292D23] md:text-5xl">
          Our Menu
        </h2>

        <div className="mt-4 h-1 w-20 bg-[#788653]" />
      </div>

      {/* Category Buttons */}
      {sections.length > 1 && (
        <div className="mb-8 flex flex-wrap gap-2">
          {sections.map((section) => (
            <button
              key={section}
              onClick={() => setActiveSection(section)}
              className={`px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
                activeSection === section
                  ? "bg-[#292D23] text-white shadow-md"
                  : "border border-[#788653]/30 bg-[#F9FAF7] text-[#292D23] hover:bg-[#788653] hover:text-white"
              }`}
            >
              {section}
            </button>
          ))}
        </div>
      )}

      {/* Menu Items */}
      {filteredItems.length === 0 ? (
        <div className="border border-gray-100 bg-[#F9FAF7] px-6 py-16 text-center">
          <h3 className="font-[var(--font-syne)] text-xl font-bold text-[#292D23]">
            Menu Coming Soon
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            No menu items available in this category.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 justify-items-center gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {filteredItems.map((item) => (
            <div key={item.id} className="w-full min-w-0">
              <FoodItemCard
                id={item.id}
                name={item.name}
                description={item.description}
                price={Number(item.price)}
                imageUrl={item.imageUrl}
                restaurantName={business.name}
                businessId={business.id}
                allowDineIn={business.allowDineIn}
                allowPickup={business.allowPickup}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
