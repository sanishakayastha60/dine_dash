import TableForm from "@/app/components/business/TableForm";
import TableList from "@/app/components/business/TableList";

export default function TablesPage() {
  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-2">Table Management</h1>

      <p className="text-gray-500 mb-8">
        Manage your restaurant seating and table availability.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <TableForm />
        <TableList />
      </div>
    </div>
  );
}
