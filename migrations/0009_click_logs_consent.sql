-- Persist attribution consent state on outbound offer clicks for S2S GA4 Measurement Protocol gating
ALTER TABLE click_logs ADD COLUMN consent_granted INTEGER;
