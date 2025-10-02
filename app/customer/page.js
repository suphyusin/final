"use client";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { DataGrid } from "@mui/x-data-grid";
import { useRouter } from "next/navigation";

/** Helpers */
function toInputDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  // yyyy-mm-dd
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL;

export default function CustomersPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editId, setEditId] = useState(null); // _id of the row being edited
  const router = useRouter();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: "",
      dateOfBirth: "",
      member_number: "",
      interest: "",
    },
  });

  /** Fetch list */
  async function fetchCustomers() {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/customer`, { cache: "no-store" });
      if (!res.ok) throw new Error(`Fetch failed: ${res.status}`);
      const data = await res.json();

      // Accept both array and {data:[...]}
      const list = Array.isArray(data) ? data : data.data ?? [];
      const mapped = list.map((c) => ({
        ...c,
        id: c._id, // required by DataGrid
      }));
      setRows(mapped);
    } catch (e) {
      console.error(e);
      alert("Failed to load customers.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCustomers();
  }, []);

  /** Create/Update submit */
  async function onSubmit(form) {
    try {
      // Normalize types and payload
      const payload = {
        name: (form.name ?? "").trim(),
        interest: (form.interest ?? "").trim(),
        // Ensure date is ISO; HTML date gives yyyy-mm-dd
        dateOfBirth: form.dateOfBirth ? new Date(form.dateOfBirth).toISOString() : null,
        member_number: Number(form.member_number),
      };

      if (!payload.dateOfBirth) {
        setError("dateOfBirth", { message: "Date of Birth is required" });
        return;
      }

      if (Number.isNaN(payload.member_number)) {
        setError("member_number", { message: "Member number must be a number" });
        return;
      }

      const method = editId ? "PUT" : "POST";
      const url = editId
        ? `${API_BASE}/customer/${editId}`
        : `${API_BASE}/customer`;

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error?.message || `Request failed: ${res.status}`);
      }

      stopEdit(); // clear form
      await fetchCustomers();
    } catch (e) {
      console.error(e);
      alert(e.message || "Submit failed");
    }
  }

  /** Delete */
  async function onDelete(row) {
    if (!confirm(`Delete customer: ${row.name}?`)) return;
    try {
      const res = await fetch(`${API_BASE}/customer/${row._id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`Delete failed: ${res.status}`);
      await fetchCustomers();
    } catch (e) {
      console.error(e);
      alert(e.message || "Delete failed");
    }
  }

  /** Start edit */
  function startEdit(row) {
    setEditId(row._id);
    reset({
      name: row.name ?? "",
      // Convert ISO to yyyy-mm-dd for <input type="date">
      dateOfBirth: toInputDate(row.dateOfBirth),
      member_number: row.member_number ?? "",
      interest: row.interest ?? "",
    });
  }

  /** Stop edit / reset form */
  function stopEdit() {
    setEditId(null);
    reset({
      name: "",
      dateOfBirth: "",
      member_number: "",
      interest: "",
    });
  }

  const columns = useMemo(
    () => [
      { field: "name", headerName: "Name", flex: 1, minWidth: 100 },
      {
        field: "dateOfBirth",
        headerName: "Date of Birth",
        minWidth: 140,
        valueFormatter: ({ value }) => {
          if (!value) return "";
          const t = Date.parse(value);
          return Number.isNaN(t) ? "" : new Date(t).toLocaleDateString();
        },
      },

      { field: "member_number", headerName: "Member #", minWidth: 120 },
      { field: "interest", headerName: "Interest", flex: 1, minWidth: 140 },

      
      {
        field: "action",
        headerName: "Action",
        minWidth: 140,
        sortable: false,
        filterable: false,
        renderCell: (params) => (
          <div className="flex gap-2">
            <button
              onClick={() => startEdit(params.row)}
              title="Edit"
              className="px-2 py-1 rounded border"
            >
              📝
            </button>
            <button
              onClick={() => onDelete(params.row)}
              title="Delete"
              className="px-2 py-1 rounded border"
            >
              🗑️
            </button>
          </div>
        ),
      },
    ],
    []
  );

  return (
    <main className="p-4 space-y-6">
      <h1 className="text-2xl font-semibold">Customers</h1>

      {/* Form */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid md:grid-cols-2 gap-4 w-full max-w-3xl p-4 border rounded"
      >
        <div className="space-y-1">
          <label className="block text-sm font-medium">Name *</label>
          <input
            type="text"
            {...register("name", { required: "Name is required" })}
            className="border rounded w-full p-2"
            placeholder="Jane Doe"
          />
          {errors.name && (
            <p className="text-red-600 text-sm">{errors.name.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <label className="block text-sm font-medium">Date of Birth *</label>
          <input
            type="date"
            {...register("dateOfBirth", { required: "Date of Birth is required" })}
            className="border rounded w-full p-2"
          />
          {errors.dateOfBirth && (
            <p className="text-red-600 text-sm">{errors.dateOfBirth.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <label className="block text-sm font-medium">Member Number *</label>
          <input
            type="number"
            {...register("member_number", {
              required: "Member number is required",
              valueAsNumber: true,
              validate: (v) =>
                Number.isFinite(v) && v >= 0 ? true : "Must be a non-negative number",
            })}
            className="border rounded w-full p-2"
            placeholder="1001"
          />
          {errors.member_number && (
            <p className="text-red-600 text-sm">{errors.member_number.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <label className="block text-sm font-medium">Interest *</label>
          <input
            type="text"
            {...register("interest", { required: "Interest is required" })}
            className="border rounded w-full p-2"
            placeholder="Photography"
          />
          {errors.interest && (
            <p className="text-red-600 text-sm">{errors.interest.message}</p>
          )}
        </div>

        <div className="md:col-span-2 flex gap-2 justify-end pt-2">
          {editId ? (
            <>
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-blue-700 hover:bg-blue-600 text-white px-4 py-2 rounded"
              >
                {isSubmitting ? "Updating..." : "Update"}
              </button>
              <button
                type="button"
                onClick={stopEdit}
                className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded"
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-green-700 hover:bg-green-600 text-white px-4 py-2 rounded"
            >
              {isSubmitting ? "Adding..." : "Add"}
            </button>
          )}
        </div>
      </form>

      {/* Grid */}
      <div className="w-full" style={{ height: 520 }}>
        <DataGrid
          rows={rows}
          columns={columns}
          loading={loading}
          disableRowSelectionOnClick
          pageSizeOptions={[5, 10, 25]}
          initialState={{
            pagination: { paginationModel: { pageSize: 10, page: 0 } },
          }}
          onRowClick={(params) => router.push(`/customer/${params.row.id}`)}
        />
      </div>
    </main>
  );
}
