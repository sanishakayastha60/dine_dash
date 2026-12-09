"use client";

import { useState } from "react";
import RestroCard from "../RestaurantCard";
import { SearchIcon, SlidersHorizontal, X } from "lucide-react";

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
  const [businessType, setBusinessType] = useState("ALL");
  const [fulfillment, setFulfillment] = useState("ALL");

  const filteredBusinesses = businesses.filter((business) => {
    const searchMatch = [
      business.name,
      business.description,
      business.address,
      business.businessType,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase());

    const typeMatch =
      businessType === "ALL" || business.businessType === businessType;

    const fulfillmentMatch =
      fulfillment === "ALL" ||
      (fulfillment === "DINE_IN" && business.allowDineIn) ||
      (fulfillment === "PICKUP" && business.allowPickup);

    return searchMatch && typeMatch && fulfillmentMatch;
  });

  const activeFilters =
    (businessType !== "ALL" ? 1 : 0) + (fulfillment !== "ALL" ? 1 : 0);

  const clearFilters = () => {
    setSearch("");
    setBusinessType("ALL");
    setFulfillment("ALL");
  };

  return (
    <>
      {/* Search */}
      <div className="mb-6">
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
            className="absolute left-5 top-1/2 -translate-y-1/2 text-[#788653]"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#292D23]"
              aria-label="Clear search"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="mb-10 border border-gray-200 bg-[#F9FAF7] p-5 md:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={19} className="text-[#788653]" />

            <h3 className="font-bold text-[#292D23]">Filter Businesses</h3>

            {activeFilters > 0 && (
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#788653] text-xs font-bold text-white">
                {activeFilters}
              </span>
            )}
          </div>

          {(activeFilters > 0 || search) && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1 text-sm font-semibold text-[#788653] hover:text-[#292D23]"
            >
              <X size={15} />
              Clear All
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Business Type */}
          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-gray-500">
              Business Type
            </label>

            <select
              value={businessType}
              onChange={(e) => setBusinessType(e.target.value)}
              className="w-full border border-gray-200 bg-white px-4 py-3 text-sm text-[#292D23] outline-none focus:border-[#788653]"
            >
              <option value="ALL">All Business Types</option>
              <option value="RESTAURANT">Restaurant</option>
              <option value="CLOUD_KITCHEN">Cloud Kitchen</option>
              <option value="BAKERY">Bakery</option>
              <option value="CAFE">Cafe</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          {/* Fulfillment */}
          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-gray-500">
              Ordering Option
            </label>

            <select
              value={fulfillment}
              onChange={(e) => setFulfillment(e.target.value)}
              className="w-full border border-gray-200 bg-white px-4 py-3 text-sm text-[#292D23] outline-none focus:border-[#788653]"
            >
              <option value="ALL">All Ordering Options</option>
              <option value="DINE_IN">Dine-in Available</option>
              <option value="PICKUP">Pickup Available</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm text-gray-500">
          Showing{" "}
          <span className="font-bold text-[#292D23]">
            {filteredBusinesses.length}
          </span>{" "}
          of {businesses.length} businesses
        </p>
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
            Try changing your search or filters.
          </p>

          <button
            onClick={clearFilters}
            className="mt-5 bg-[#292D23] px-6 py-3 text-xs font-bold tracking-widest text-white transition-colors hover:bg-[#788653]"
          >
            CLEAR FILTERS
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
