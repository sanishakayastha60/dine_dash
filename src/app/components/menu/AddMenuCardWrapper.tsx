import { Suspense } from "react";
import { connection } from "next/server";

import { getSelectedCategories } from "@/actions/CategoryAction";
import AddMenuCard from "./AddMenuCard";
import MenuList from "./MenuList";

export default function AddMenuCardWrapper() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4 animate-pulse">
          <div className="h-10 w-48 rounded bg-gray-200" />
          <div className="h-48 rounded bg-gray-100" />
        </div>
      }
    >
      <AddMenuCardContent />
    </Suspense>
  );
}

async function AddMenuCardContent() {
  await connection();

  const result = await getSelectedCategories();

  if (!result.success) {
    return <p>Unable to load food categories.</p>;
  }

  if (result.categories.length === 0) {
    return (
      <p className="text-sm text-gray-500">
        No selected food categories. Please select categories first.
      </p>
    );
  }

  return (
    <div>
      <AddMenuCard categories={result.categories} />
      <MenuList />
    </div>
  );
}
