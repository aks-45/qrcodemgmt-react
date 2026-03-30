import { useEffect, useState } from "react";
import { Download, Search, Trash2 } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { apiRequest } from "../utils/api";

export default function RecordsPage() {
  const { token } = useAuth();
  const { showToast, updateToast } = useToast();
  const [records, setRecords] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 10, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sortOrder, setSortOrder] = useState("desc");
  const [sortBy, setSortBy] = useState("created_at");

  useEffect(() => {
    const timeoutId = setTimeout(() => setDebouncedSearch(search.trim()), 350);
    return () => clearTimeout(timeoutId);
  }, [search]);

  useEffect(() => {
    void fetchRecords(1);
  }, [debouncedSearch, startDate, endDate, sortBy, sortOrder]);

  async function fetchRecords(page = meta.page) {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(meta.limit),
        sortBy,
        sortOrder
      });

      if (debouncedSearch) params.set("search", debouncedSearch);
      if (startDate) params.set("startDate", startDate);
      if (endDate) params.set("endDate", endDate);

      const result = await apiRequest(`/api/records?${params.toString()}`, { token });

      if (!result.ok) {
        showToast(result.payload?.error?.message || "Failed to load records.", "error");
        return;
      }

      setRecords(result.payload.data || []);
      setMeta(result.payload.meta || { page: 1, limit: 10, totalPages: 1, total: 0 });
    } catch (_error) {
      showToast("Server error while loading records.", "error");
    } finally {
      setLoading(false);
    }
  }

  async function deleteRecord(id) {
    const toastId = showToast("Deleting record...", "loading", 0);

    try {
      const result = await apiRequest(`/api/records/${id}`, { method: "DELETE", token });

      if (!result.ok) {
        updateToast(toastId, {
          kind: "error",
          message: result.payload?.error?.message || "Failed to delete record."
        }, 3000);
        return;
      }

      updateToast(toastId, { kind: "success", message: "Record deleted successfully." }, 2300);
      await fetchRecords(meta.page);
      setDeleteTarget(null);
    } catch (_error) {
      updateToast(toastId, { kind: "error", message: "Server error while deleting record." }, 3000);
    }
  }

  async function exportCsv() {
    const toastId = showToast("Preparing CSV export...", "loading", 0);
    const params = new URLSearchParams();
    if (debouncedSearch) params.set("search", debouncedSearch);
    if (startDate) params.set("startDate", startDate);
    if (endDate) params.set("endDate", endDate);

    try {
      const response = await apiRequest(`/api/records/export/csv?${params.toString()}`, {
        token,
        raw: true
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        updateToast(toastId, {
          kind: "error",
          message: payload?.error?.message || "CSV export failed."
        }, 3000);
        return;
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "medicine-records.csv";
      link.click();
      URL.revokeObjectURL(url);
      updateToast(toastId, { kind: "success", message: "CSV exported successfully." }, 2200);
    } catch (_error) {
      updateToast(toastId, { kind: "error", message: "Failed to export CSV." }, 3000);
    }
  }

  return (
    <section className="content-card">
      <div className="card-header records-header">
        <div>
          <h2>View Records</h2>
          <p>Search, filter, sort, paginate, delete, and export QR-linked medicine records.</p>
        </div>
        <div className="button-row">
          <button type="button" className="secondary-button" onClick={exportCsv}>
            <Download size={16} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      <div className="toolbar">
        <div className="search-wrap">
          <Search size={16} />
          <input
            type="search"
            value={search}
            placeholder="Search medicine name or batch number"
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} />
        <input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} />
        <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
          <option value="created_at">Created Date</option>
          <option value="medicine_name">Medicine Name</option>
          <option value="batch_number">Batch Number</option>
          <option value="id">ID</option>
        </select>
        <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}>
          <option value="desc">Descending</option>
          <option value="asc">Ascending</option>
        </select>
      </div>

      {loading ? (
        <div className="skeleton-wrap">
          <div className="skeleton row-skeleton" />
          <div className="skeleton row-skeleton" />
          <div className="skeleton row-skeleton" />
        </div>
      ) : null}
      {!loading && !records.length ? <p className="status-text">No records found.</p> : null}

      {records.length ? (
        <div className="table-wrap">
          <table className="modern-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Medicine Name</th>
                <th>Batch Number</th>
                <th>QR Code</th>
                <th>Created Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.id}>
                  <td data-label="ID">{record.id}</td>
                  <td data-label="Medicine Name">{record.medicine_name}</td>
                  <td data-label="Batch Number">{record.batch_number}</td>
                  <td data-label="QR Code" className="qr-cell">
                    <img src={record.qr_code} alt={`QR ${record.batch_number}`} width="64" height="64" />
                  </td>
                  <td data-label="Created Date">{new Date(record.created_at).toLocaleString()}</td>
                  <td data-label="Actions">
                    <button
                      type="button"
                      className="danger-button"
                      onClick={() => setDeleteTarget(record)}
                    >
                      <Trash2 size={15} />
                      <span>Delete</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      <div className="pagination-row">
        <button
          type="button"
          onClick={() => fetchRecords(meta.page - 1)}
          disabled={meta.page <= 1 || loading}
        >
          Previous
        </button>
        <span>
          Page {meta.page} of {meta.totalPages}
        </span>
        <button
          type="button"
          onClick={() => fetchRecords(meta.page + 1)}
          disabled={meta.page >= meta.totalPages || loading}
        >
          Next
        </button>
      </div>

      {deleteTarget ? (
        <div className="modal-overlay">
          <div className="modal-card">
            <h4>Delete Record</h4>
            <p>
              Are you sure you want to delete batch <strong>{deleteTarget.batch_number}</strong>?
            </p>
            <div className="modal-actions">
              <button type="button" className="ghost-button" onClick={() => setDeleteTarget(null)}>
                Cancel
              </button>
              <button type="button" className="danger-button" onClick={() => deleteRecord(deleteTarget.id)}>
                Delete
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
