-- Phase 17.1F/Reporting: widen community_post_reports.reason to 1000 chars (PG17 & H2 compatible)
ALTER TABLE community_post_reports ALTER COLUMN reason SET DATA TYPE VARCHAR(1000);
