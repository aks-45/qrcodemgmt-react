CREATE TABLE IF NOT EXISTS medicine_qr_records (
  id BIGSERIAL PRIMARY KEY,
  medicine_name TEXT NOT NULL,
  batch_number TEXT NOT NULL UNIQUE,
  qr_code TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_medicine_name ON medicine_qr_records (medicine_name);
CREATE INDEX IF NOT EXISTS idx_batch_number ON medicine_qr_records (batch_number);
CREATE INDEX IF NOT EXISTS idx_created_at ON medicine_qr_records (created_at);
