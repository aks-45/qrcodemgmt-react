export default function Notification({ message, kind, onClose }) {
  if (!message) return null;

  return (
    <div className={`notification ${kind}`} role="status">
      <span>{message}</span>
      <button type="button" onClick={onClose} aria-label="Dismiss notification">
        x
      </button>
    </div>
  );
}
