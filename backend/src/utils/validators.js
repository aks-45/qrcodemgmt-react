export function sanitizeInput(value) {
  return typeof value === "string" ? value.trim() : "";
}

export function validateCreatePayload(payload) {
  const medicineName = sanitizeInput(payload.medicineName);
  const batchNumber = sanitizeInput(payload.batchNumber);

  const errors = {};

  if (!medicineName) {
    errors.medicineName = "Medicine name is required.";
  }

  if (!batchNumber) {
    errors.batchNumber = "Batch number is required.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    medicineName,
    batchNumber
  };
}
