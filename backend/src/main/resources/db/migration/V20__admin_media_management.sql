-- Phase 17.1: Admin Media Management (Multi-image gallery, upload storage metadata, soft-delete, history & optimistic locking)
-- Compatible with both PostgreSQL 17 and H2 MODE=PostgreSQL.

ALTER TABLE destination_images ADD COLUMN IF NOT EXISTS thumbnail_url VARCHAR(500);
ALTER TABLE destination_images ADD COLUMN IF NOT EXISTS storage_key VARCHAR(260);
ALTER TABLE destination_images ADD COLUMN IF NOT EXISTS storage_provider VARCHAR(32) NOT NULL DEFAULT 'LOCAL_STATIC';
ALTER TABLE destination_images ADD COLUMN IF NOT EXISTS source_type VARCHAR(32) NOT NULL DEFAULT 'SEED';
ALTER TABLE destination_images ADD COLUMN IF NOT EXISTS mime_type VARCHAR(60);
ALTER TABLE destination_images ADD COLUMN IF NOT EXISTS file_size_bytes BIGINT;
ALTER TABLE destination_images ADD COLUMN IF NOT EXISTS alt_text VARCHAR(240);
ALTER TABLE destination_images ADD COLUMN IF NOT EXISTS description VARCHAR(500);
ALTER TABLE destination_images ADD COLUMN IF NOT EXISTS display_order INT NOT NULL DEFAULT 0;
ALTER TABLE destination_images ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE destination_images ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE destination_images ADD COLUMN IF NOT EXISTS deleted_by BIGINT;
ALTER TABLE destination_images ADD COLUMN IF NOT EXISTS uploaded_by BIGINT;
ALTER TABLE destination_images ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE destination_images ADD COLUMN IF NOT EXISTS version BIGINT NOT NULL DEFAULT 0;

UPDATE destination_images
SET storage_provider = CASE
    WHEN image_url LIKE '/images/%' THEN 'LOCAL_STATIC'
    WHEN image_url LIKE '/api/media/%' THEN 'LOCAL_UPLOAD'
    ELSE 'WIKIMEDIA'
END,
source_type = CASE
    WHEN image_url LIKE '/images/%' THEN 'SEED'
    WHEN image_url LIKE '/api/media/%' THEN 'UPLOAD'
    ELSE 'WIKIMEDIA'
END
WHERE storage_provider = 'LOCAL_STATIC';

CREATE INDEX IF NOT EXISTS idx_dest_images_dest_order ON destination_images(destination_id, is_deleted, is_cover, display_order, id);

CREATE TABLE IF NOT EXISTS destination_image_history (
    id BIGSERIAL PRIMARY KEY,
    destination_id BIGINT NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
    image_id BIGINT,
    admin_user_id BIGINT,
    action_type VARCHAR(40) NOT NULL,
    old_cover_url VARCHAR(500),
    new_cover_url VARCHAR(500),
    note VARCHAR(500),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_dest_img_hist_dest ON destination_image_history(destination_id, created_at DESC);
