import { useEffect, useRef, useState } from "react";
import { Camera, SearchCheck } from "lucide-react";
import BarcodeScanner from "react-qr-barcode-scanner";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { apiRequest } from "../utils/api";

export default function ScannerViewPage() {
  const { token } = useAuth();
  const { showToast } = useToast();
  const [batchNumber, setBatchNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [error, setError] = useState("");
  const [record, setRecord] = useState(null);
  const inputRef = useRef(null);
  const scannedRef = useRef(false);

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

  async function startCamera() {
    setError("");
    setCameraError("");
    scannedRef.current = false;

    const isLocalhost = ["localhost", "127.0.0.1", "::1"].includes(window.location.hostname);
    const secureForCamera = window.isSecureContext || isLocalhost;

    if (!secureForCamera) {
      const detail = "Camera requires HTTPS (or localhost) in this browser.";
      setError(detail);
      showToast(detail, "error");
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      const detail = "Camera API is not available on this browser/device.";
      setError(detail);
      showToast(detail, "error");
      return;
    }

    setCameraOpen(true);
  }

  async function closeCamera() {
    scannedRef.current = false;
    setCameraOpen(false);
  }

  async function handleCameraUpdate(scanError, scanResult) {
    if (scanError && !cameraError) {
      const message = String(scanError?.message || "");
      if (message && !/No MultiFormat Readers|NotFoundException/i.test(message)) {
        setCameraError("Camera is active. Keep the QR centered and steady.");
      }
    }

    const scannedText = scanResult?.text;
    if (!scannedText || scannedRef.current) return;

    scannedRef.current = true;
    setBatchNumber(scannedText.trim());
    setCameraOpen(false);
    showToast("QR scanned from camera.", "success");
    await fetchByBatch(scannedText);
  }

  function handleCameraInitError() {
    setCameraError("Unable to initialize camera. Check permissions and browser settings.");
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

        <div className="scanner-action-row">
          <button type="button" className="secondary-button camera-launch-button" onClick={startCamera}>
            <Camera size={16} />
            <span>Scan With Camera</span>
          </button>
        </div>
        <p className="scanner-hint">Camera works on localhost or HTTPS origin with camera permission enabled.</p>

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

      {cameraOpen ? (
        <div className="modal-overlay">
          <div className="modal-card camera-modal">
            <h4>Camera QR Scan</h4>
            <p>Point your camera at the QR code. It will auto-scan and fetch details.</p>

            <div className="camera-region">
              <BarcodeScanner
                width={480}
                height={320}
                facingMode="environment"
                delay={350}
                onUpdate={handleCameraUpdate}
                onError={handleCameraInitError}
              />
            </div>

            {cameraError ? <p className="field-error">{cameraError}</p> : null}

            <div className="modal-actions">
              <button type="button" className="ghost-button" onClick={closeCamera}>
                Close Camera
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
