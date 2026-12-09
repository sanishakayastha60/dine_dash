"use client";

import { useMemo, useState } from "react";
import {
  SearchIcon,
  ShoppingCart,
  Plus,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { toast } from "sonner";
import FoodItemCard from "../FoodItemCard";

interface FoodItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  category: {
    id: string;
    name: string;
  };
  business: {
    id: string;
    name: string;
    address: string;
    allowDineIn: boolean;
    allowPickup: boolean;
  };
}

export default function FoodSearch({ foodItems }: { foodItems: FoodItem[] }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [business, setBusiness] = useState("ALL");
  const [sort, setSort] = useState("default");
  const [addingId, setAddingId] = useState<string | null>(null);

  const { addToCart } = useCart();

  const categories = useMemo(
    () => [
      ...new Map(
        foodItems.map((item) => [item.category.id, item.category]),
      ).values(),
    ],
    [foodItems],
  );

  const businesses = useMemo(
    () => [
      ...new Map(
        foodItems.map((item) => [item.business.id, item.business]),
      ).values(),
    ],
    [foodItems],
  );

  const filteredFood = useMemo(() => {
    let result = foodItems.filter((item) => {
      const matchesSearch = [
        item.name,
        item.description ?? "",
        item.category.name,
        item.business.name,
        item.business.address,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase().trim());

      const matchesCategory =
        category === "ALL" || item.category.id === category;

      const matchesBusiness =
        business === "ALL" || item.business.id === business;

      return matchesSearch && matchesCategory && matchesBusiness;
    });

    if (sort === "low-high") {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    }

    if (sort === "high-low") {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    }

    if (sort === "name") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [foodItems, search, category, business, sort]);

  const clearFilters = () => {
    setSearch("");
    setCategory("ALL");
    setBusiness("ALL");
    setSort("default");
  };

  const handleAddToCart = async (item: FoodItem) => {
    try {
      setAddingId(item.id);

      await addToCart(item.id, {
        name: item.name,
        description: item.description,
        price: Number(item.price),
        imageUrl: item.imageUrl,
        businessId: item.business.id,
        restaurantName: item.business.name,
        allowDineIn: item.business.allowDineIn,
        allowPickup: item.business.allowPickup,
      });

      toast.success(`${item.name} added to cart!`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to add item to cart",
      );
    } finally {
      setAddingId(null);
    }
  };

  return (
    <>
      {/* Search */}
      <div className="relative mb-6">
        <SearchIcon
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          size={20}
        />

        <input
          type="text"
          placeholder="Search food, category or restaurant..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full border border-gray-200 bg-white py-4 pl-12 pr-12 shadow-sm outline-none focus:border-[#788653] focus:ring-2 focus:ring-[#788653]/20"
        />

        {search && (
          <button
            onClick={() => setSearch("")}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
            aria-label="Clear search"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="mb-8 border border-gray-200 bg-[#F9FAF7] p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-[#292D23]">
            <SlidersHorizontal size={18} />
            Filters
          </div>

          <button
            onClick={clearFilters}
            className="text-sm font-semibold text-[#788653] hover:underline"
          >
            Clear all
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Category */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-600">
              Food Category
            </label>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border border-gray-200 bg-white p-3 text-sm outline-none focus:border-[#788653]"
            >
              <option value="ALL">All Categories</option>

              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Restaurant */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-600">
              Restaurant
            </label>

            <select
              value={business}
              onChange={(e) => setBusiness(e.target.value)}
              className="w-full border border-gray-200 bg-white p-3 text-sm outline-none focus:border-[#788653]"
            >
              <option value="ALL">All Restaurants</option>

              {businesses.map((restaurant) => (
                <option key={restaurant.id} value={restaurant.id}>
                  {restaurant.name}
                </option>
              ))}
            </select>
          </div>

          {/* Sorting */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-600">
              Sort By
            </label>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full border border-gray-200 bg-white p-3 text-sm outline-none focus:border-[#788653]"
            >
              <option value="default">Default</option>
              <option value="low-high">Price: Low to High</option>
              <option value="high-low">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results count */}
      <div className="mb-8 flex items-center justify-between">
        <p className="text-sm text-gray-500">
          Showing{" "}
          <span className="font-bold text-[#292D23]">
            {filteredFood.length}
          </span>{" "}
          of {foodItems.length} food items
        </p>
      </div>

      {/* Food Cards */}
      {filteredFood.length === 0 ? (
        <div className="py-16 text-center">
          <h3 className="text-xl font-bold text-[#292D23]">
            No Food Items Found
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            Try changing your search or filters.
          </p>

          <button
            onClick={clearFilters}
            className="mt-5 bg-[#292D23] px-6 py-3 text-sm font-bold text-white hover:bg-[#788653]"
          >
            CLEAR FILTERS
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 justify-items-center gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4">
          {filteredFood.map((item) => (
            <div key={item.id} className="w-full min-w-0 flex justify-center">
              <FoodItemCard
                id={item.id}
                name={item.name}
                description={item.description}
                price={Number(item.price)}
                imageUrl={item.imageUrl}
                restaurantName={item.business.name}
                businessId={item.business.id}
                allowDineIn={item.business.allowDineIn}
                allowPickup={item.business.allowPickup}
              />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
