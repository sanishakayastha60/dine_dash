"use client";

import { useEffect, useRef } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function SearchBar() {
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: any) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
      if (event.key === "Escape") {
        searchRef?.current?.blur();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <form
      //   onSubmit={handleSearch}
      className="group relative hidden w-56 md:block   ml-auto mr-2 hidden w-56 shrink-0 transition-all duration-300 ease-in-out md:block md:focus-within:w-[400px] lg:w-72"
    >
      <Search className=" absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 group-focus-within:text-green-500 transition-colors duration-200" />
      <Input
        ref={searchRef}
        id="search"
        type="search"
        placeholder="Search anything"
        className="h-10 border-gray-200 bg-gray-50 pl-10 focus-visible:bg-white border focus:shadow-md focus:shadow-green-500/30 focus:font-semibold"
        aria-keyshortcuts="Control+K Meta+K"
      />
      <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded border bg-white px-1.5 py-0.5 text-[11px] font-medium text-gray-400 transition-opacity duration-200 group-focus-within:opacity-0">
        Ctrl K
      </kbd>
    </form>
  );
}
