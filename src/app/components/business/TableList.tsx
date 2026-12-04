"use client";

import { useEffect, useState } from "react";
import {
  getBusinessTables,
  updateTable,
  deleteTable,
} from "@/actions/TableAction";

type Table = {
  id: string;
  tableNumber: string;
  capacity: number;
  isActive: boolean;
};

export default function TableList() {
  const [tables, setTables] = useState<Table[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editNumber, setEditNumber] = useState("");
  const [editCapacity, setEditCapacity] = useState("2");

  async function loadTables() {
    setLoading(true);

    try {
      const result = await getBusinessTables();

      if (result.success) {
        setTables(result.tables);
      } else {
        setMessage("Unable to retrieve tables.");
      }
    } catch (error) {
      console.error(error);
      setMessage("Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTables();
  }, []);

  function startEditing(table: Table) {
    setEditingId(table.id);
    setEditNumber(table.tableNumber);
    setEditCapacity(String(table.capacity));
    setMessage("");
  }

  async function handleUpdate(table: Table) {
    const result = await updateTable(
      table.id,
      editNumber,
      Number(editCapacity),
      table.isActive,
    );

    setMessage(result.message);

    if (result.success) {
      setEditingId(null);
      await loadTables();
    }
  }

  async function handleToggle(table: Table) {
    const result = await updateTable(
      table.id,
      table.tableNumber,
      table.capacity,
      !table.isActive,
    );

    setMessage(result.message);

    if (result.success) {
      await loadTables();
    }
  }

  async function handleDelete(tableId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this table?",
    );

    if (!confirmed) return;

    const result = await deleteTable(tableId);

    setMessage(result.message);

    if (result.success) {
      await loadTables();
    }
  }

  if (loading) {
    return <p className="text-gray-500">Loading tables...</p>;
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border p-6">
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-xl font-bold">Your Tables ({tables.length})</h2>

        <button
          onClick={loadTables}
          className="text-sm text-red-500 hover:underline"
        >
          Refresh
        </button>
      </div>

      {message && <p className="text-sm text-gray-600 mb-4">{message}</p>}

      {tables.length === 0 ? (
        <p className="text-gray-500 text-sm">No tables added yet.</p>
      ) : (
        <div className="space-y-3">
          {tables.map((table) => (
            <div key={table.id} className="border rounded-xl p-4">
              {editingId === table.id ? (
                <div className="space-y-3">
                  <input
                    value={editNumber}
                    onChange={(e) => setEditNumber(e.target.value)}
                    className="w-full border rounded-lg p-2"
                    placeholder="Table number"
                  />

                  <select
                    value={editCapacity}
                    onChange={(e) => setEditCapacity(e.target.value)}
                    className="w-full border rounded-lg p-2"
                  >
                    {Array.from({ length: 20 }, (_, i) => i + 1).map(
                      (count) => (
                        <option key={count} value={count}>
                          {count} People
                        </option>
                      ),
                    )}
                  </select>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleUpdate(table)}
                      className="bg-red-500 text-white px-3 py-2 rounded-lg"
                    >
                      Save
                    </button>

                    <button
                      onClick={() => setEditingId(null)}
                      className="bg-gray-200 px-3 py-2 rounded-lg"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-bold">Table {table.tableNumber}</h3>

                      <p className="text-sm text-gray-500">
                        Capacity: {table.capacity} people
                      </p>

                      <span
                        className={`text-xs font-semibold ${
                          table.isActive ? "text-green-600" : "text-red-500"
                        }`}
                      >
                        {table.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mt-3">
                    <button
                      onClick={() => startEditing(table)}
                      className="bg-blue-100 text-blue-700 px-3 py-2 rounded-lg text-sm"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleToggle(table)}
                      className="bg-yellow-100 text-yellow-700 px-3 py-2 rounded-lg text-sm"
                    >
                      {table.isActive ? "Deactivate" : "Activate"}
                    </button>

                    <button
                      onClick={() => handleDelete(table.id)}
                      className="bg-red-100 text-red-700 px-3 py-2 rounded-lg text-sm"
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
