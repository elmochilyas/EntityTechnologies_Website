-- Additive CAS markers for independent commercial offer and public settings mutations.
-- This migration runs once after 0001; it preserves all existing rows and values.
ALTER TABLE offers ADD COLUMN last_mutation_id TEXT;
ALTER TABLE site_settings ADD COLUMN last_mutation_id TEXT;
