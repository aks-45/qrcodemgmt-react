import { useEffect, useRef, useState } from "react";
import { SearchCheck } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { apiRequest } from "../utils/api";

export default function ScannerViewPage() {
  const { token } = useAuth();
  const { showToast } = useToast();
  const [batchNumber, setBatchNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [record, setRecord] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  async function fetchByBatch(batchValue) {
    const batch = batchValue.trim();

    if (!batch) {
      setError("Batch number is required.");
      setRecord(null);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result = await apiRequest(`/api/records/batch/${encodeURIComponent(batch)}`, { token });

      if (!result.ok) {
        setRecord(null);
        const message = result.payload?.error?.message || "Failed to fetch record.";
        setError(message);
        showToast(message, "error");
        return;
      }

      setRecord(result.payload.data);
      showToast("Record loaded successfully.", "success");
    } catch (_error) {
      setRecord(null);
      setError("Server error while fetching details.");
      showToast("Server error while fetching details.", "error");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    await fetchByBatch(batchNumber);
  }

  return (
    <div className="scanner-shell page-enter">
      <header className="scanner-header">
        <div>
          <h1>Batch Scanner View</h1>
          <p>Use your 2D scanner and hit Enter to retrieve verified medicine record details.</p>
        </div>
      </header>

      <section className="content-card scanner-card">
        <form className="scanner-form" onSubmit={handleSubmit}>
          <label>
            Batch Number
            <input
              ref={inputRef}
              type="text"
              value={batchNumber}
              onChange={(event) => setBatchNumber(event.target.value)}
              placeholder="Scan or type batch number"
              autoComplete="off"
            />
          </label>

          <button type="submit" className="primary-button" disabled={loading}>
            <SearchCheck size={16} />
            <span>{loading ? "Fetching..." : "View Details"}</span>
          </button>
        </form>

        {error ? <p className="field-error">{error}</p> : null}

        {record ? (
          <div className="scanner-result animate-pop">
            <h2>Medicine Details</h2>
            <dl>
              <div>
                <dt>ID</dt>
                <dd>{record.id}</dd>
              </div>
              <div>
                <dt>Medicine Name</dt>
                <dd>{record.medicine_name}</dd>
              </div>
              <div>
                <dt>Batch Number</dt>
                <dd>{record.batch_number}</dd>
              </div>
              <div>
                <dt>Created Date</dt>
                <dd>{new Date(record.created_at).toLocaleString()}</dd>
              </div>
            </dl>
            <div className="scanner-qr-box">
              <h3>QR Preview</h3>
              <img src={record.qr_code} alt={`QR ${record.batch_number}`} width="180" height="180" />
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
