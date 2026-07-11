-- Create PostgreSQL extension for exclusion constraints (requires superuser)
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- Add Exclusion Constraint for no overlapping reservations
ALTER TABLE "reservations"
ADD CONSTRAINT no_overlapping_reservations
EXCLUDE USING gist (
  "roomId" WITH =,
  tstzrange("startDate", "endDate", '[)') WITH &&
)
WHERE (status IN ('PENDING_APPROVAL', 'APPROVED', 'CONFIRMED'));

-- Create Index for performance
CREATE INDEX IF NOT EXISTS idx_reservations_room_dates 
ON reservations ("roomId", "startDate", "endDate");

CREATE INDEX IF NOT EXISTS idx_reservations_status 
ON reservations (status);

CREATE INDEX IF NOT EXISTS idx_reservations_expires_at 
ON reservations ("expiresAt") 
WHERE status = 'PENDING_APPROVAL';

CREATE INDEX IF NOT EXISTS idx_invoices_payment_status 
ON invoices ("paymentStatus");

CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at 
ON audit_logs ("createdAt" DESC);
