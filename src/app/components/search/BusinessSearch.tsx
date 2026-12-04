"use client";

import { useState } from "react";
import RestroCard from "../RestaurantCard";
import { SearchIcon } from "lucide-react";

interface Business {
  id: string;
  name: string;
  description: string | null;
  address: string;
  businessType: string;
  coverUrl: string;
  logoUrl: string;
  allowPickup: boolean;
  allowDineIn: boolean;
}

export default function BusinessSearch({
  businesses,
}: {
  businesses: Business[];
}) {
  const [search, setSearch] = useState("");

  const filteredBusinesses = businesses.filter((business) =>
    [
      business.name,
      business.description,
      business.address,
      business.businessType,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <>
      <div className="mb-10">
        <div className="relative group">
          <input
            type="text"
            placeholder="Search restaurants, locations, or businesses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-gray-200 bg-[#F9FAF7] py-5 pl-14 pr-14 text-sm text-[#292D23] placeholder:text-gray-400 outline-none transition-all duration-300 focus:border-[#788653] focus:bg-white focus:shadow-[0_8px_30px_rgba(41,45,35,0.08)]"
          />

          <SearchIcon
            size={21}
            className="absolute left-5 top-1/2 -translate-y-1/2 text-[#788653] transition-transform duration-300 group-focus-within:scale-110"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 transition-colors hover:text-[#292D23]"
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Business Cards */}

      {filteredBusinesses.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center bg-[#788653]/10 text-3xl">
            🍽️
          </div>
          <h3 className="font-[var(--font-syne)] text-xl font-bold text-[#292D23]">
            No Businesses Found
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            No businesses found matching "{search}".
          </p>
          <button
            onClick={() => setSearch("")}
            className="mt-5 bg-[#292D23] px-6 py-3 text-xs font-bold tracking-widest text-white transition-colors hover:bg-[#788653]"
          >
            CLEAR SEARCH
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 justify-items-center gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4">
          {filteredBusinesses.map((business) => (
            <div key={business.id} className="w-full min-w-0">
              <RestroCard
                id={business.id}
                name={business.name}
                description={business.description}
                address={business.address}
                businessType={business.businessType}
                coverUrl={business.coverUrl}
                logoUrl={business.logoUrl}
                allowDineIn={business.allowDineIn}
                allowPickup={business.allowPickup}
              />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
