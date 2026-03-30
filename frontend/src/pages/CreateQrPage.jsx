import { useState } from "react";
import { Sparkles } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { apiRequest } from "../utils/api";

export default function CreateQrPage() {
  const { token } = useAuth();
  const { showToast, updateToast } = useToast();
  const [medicineName, setMedicineName] = useState("");
  const [batchNumber, setBatchNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [qrPreview, setQrPreview] = useState("");
  const [createdBatchNumber, setCreatedBatchNumber] = useState("");
  const [showQrPopup, setShowQrPopup] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  async function downloadQr() {
    if (!qrPreview || !createdBatchNumber) return;

    const link = document.createElement("a");
    link.href = qrPreview;
    link.download = `qr-${createdBatchNumber}.png`;
    link.click();
    showToast("QR downloaded successfully.", "success");
  }

  async function copyQr() {
    if (!qrPreview || !createdBatchNumber) return;

    try {
      if (navigator.clipboard && window.ClipboardItem) {
        const blob = await fetch(qrPreview).then((response) => response.blob());
        await navigator.clipboard.write([
          new window.ClipboardItem({
            [blob.type]: blob
          })
        ]);
        showToast("QR image copied to clipboard.", "success");
        return;
      }

      await navigator.clipboard.writeText(createdBatchNumber);
      showToast("Clipboard image API unavailable. Batch number copied instead.", "success");
    } catch (_error) {
      showToast("Failed to copy QR.", "error");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const localErrors = {};
    if (!medicineName.trim()) {
      localErrors.medicineName = "Medicine name is required.";
    }
    if (!batchNumber.trim()) {
      localErrors.batchNumber = "Batch number is required.";
    }

    setFieldErrors(localErrors);
    if (Object.keys(localErrors).length) {
      showToast("Please fix validation errors.", "error");
      return;
    }

    try {
      setLoading(true);
      const toastId = showToast("Generating QR record...", "loading", 0);

      const result = await apiRequest("/api/records", {
        method: "POST",
        token,
        body: {
          medicineName: medicineName.trim(),
          batchNumber: batchNumber.trim()
        }
      });

      if (!result.ok) {
        if (result.payload?.error?.code === "VALIDATION_ERROR") {
          setFieldErrors(result.payload.error.details || {});
          updateToast(toastId, { kind: "error", message: "Please fix validation errors." }, 3000);
          return;
        }
        if (result.payload?.error?.code === "DUPLICATE_BATCH_NUMBER") {
          setFieldErrors({ batchNumber: result.payload.error.message });
          updateToast(toastId, { kind: "error", message: result.payload.error.message }, 3000);
          return;
        }
        updateToast(toastId, {
          kind: "error",
          message: result.payload?.error?.message || "Failed to create QR record."
        }, 3000);
        return;
      }

      setMedicineName("");
      setBatchNumber("");
      setFieldErrors({});
      setQrPreview(result.payload.data.qr_code);
      setCreatedBatchNumber(result.payload.data.batch_number);
      setShowQrPopup(true);
      updateToast(toastId, { kind: "success", message: "QR record created successfully." }, 2200);
    } catch (_error) {
      showToast("Server error while creating record.", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="content-card">
      <div className="card-header">
        <h2>Create QR Code</h2>
        <p>Generate and store QR instantly based on the exact batch number value.</p>
      </div>

      <form className="form-grid" onSubmit={handleSubmit} noValidate>
        <label>
          Medicine Name
          <input
            type="text"
            value={medicineName}
            onChange={(event) => setMedicineName(event.target.value)}
            placeholder="Enter medicine name"
          />
          {fieldErrors.medicineName ? <small className="field-error">{fieldErrors.medicineName}</small> : null}
        </label>

        <label>
          Batch Number
          <input
            type="text"
            value={batchNumber}
            onChange={(event) => setBatchNumber(event.target.value)}
            placeholder="Enter batch number"
          />
          {fieldErrors.batchNumber ? <small className="field-error">{fieldErrors.batchNumber}</small> : null}
        </label>

        <button type="submit" className="primary-button" disabled={loading}>
          <Sparkles size={16} />
          <span>{loading ? "Creating..." : "Create QR Record"}</span>
        </button>
      </form>

      {qrPreview ? (
        <div className="qr-preview animate-pop">
          <h3>Generated QR Preview</h3>
          <img src={qrPreview} alt="Generated QR code" width="220" height="220" />
        </div>
      ) : null}

      {showQrPopup ? (
        <div className="iphone-modal-overlay">
          <div className="iphone-popup animate-pop">
            <div className="iphone-notch" />
            <div className="iphone-screen">
              <p className="iphone-title">QR Ready</p>
              <p className="iphone-subtitle">Batch {createdBatchNumber}</p>
              <div className="iphone-qr-wrap">
                <img src={qrPreview} alt="Generated QR code popup" width="210" height="210" />
              </div>

              <div className="iphone-actions">
                <button type="button" className="ghost-button" onClick={copyQr}>
                  Copy
                </button>
                <button type="button" className="primary-button" onClick={downloadQr}>
                  Download
                </button>
              </div>

              <button type="button" className="iphone-close" onClick={() => setShowQrPopup(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
