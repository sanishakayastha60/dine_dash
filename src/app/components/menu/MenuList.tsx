import { getMenuItems } from "@/actions/MenuItemAction";
import MenuGrid from "./MenuGrid";

export default async function MenuList() {
  const result = await getMenuItems();

  if (!result.success) {
    return (
      <p className="text-red-500">{result.message || "Unable to load menu."}</p>
    );
  }

  if (result.menuItems.length === 0) {
    return (
      <div className="rounded-xl border bg-white p-10 text-center">
        <h3 className="text-lg font-semibold">No menu items yet</h3>
        <p className="mt-2 text-sm text-gray-500">
          Start adding delicious dishes to your menu.
        </p>
      </div>
    );
  }

  return <MenuGrid menuItems={result.menuItems} />;
}
