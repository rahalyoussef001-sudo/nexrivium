-- Persist GA4 client_id and session_id on consented outbound offer clicks for S2S Measurement Protocol attribution
ALTER TABLE click_logs ADD COLUMN ga_client_id TEXT;
ALTER TABLE click_logs ADD COLUMN ga_session_id TEXT;
