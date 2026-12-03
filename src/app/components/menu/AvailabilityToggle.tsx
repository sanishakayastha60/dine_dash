"use client";

import { useState, useTransition } from "react";
import { toggleMenuItemAvailability } from "@/actions/MenuItemAction";

interface AvailabilityToggleProps {
  menuItemId: string;
  initialAvailable: boolean;
}

export default function AvailabilityToggle({
  menuItemId,
  initialAvailable,
}: AvailabilityToggleProps) {
  const [isAvailable, setIsAvailable] = useState(initialAvailable);
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    const nextValue = !isAvailable;
    setIsAvailable(nextValue); // Optimistic update

    startTransition(async () => {
      const result = await toggleMenuItemAvailability(menuItemId, nextValue);
      if (!result.success) {
        setIsAvailable(!nextValue); // Revert on failure
        alert(result.message || "Could not update availability.");
      }
    });
  };

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        role="switch"
        aria-checked={isAvailable}
        aria-label={isAvailable ? "Mark as unavailable" : "Mark as available"}
        disabled={isPending}
        onClick={handleToggle}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none disabled:opacity-60 ${
          isAvailable ? "bg-emerald-600" : "bg-gray-300"
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ease-in-out ${
            isAvailable ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>

      <span
        className={`text-xs font-medium ${
          isAvailable ? "text-emerald-700" : "text-gray-500"
        }`}
      >
        {isAvailable ? "Available" : "Unavailable"}
      </span>
    </div>
  );
}
