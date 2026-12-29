-- ============================================================================
-- TripMate AI — Flyway Migration V25
-- Fix business logic: link TripMember to UserAccount & support link_member_id on invitations.
-- Non-destructive, idempotent, compatible with PostgreSQL 15-17 and H2 (MODE=PostgreSQL).
-- ============================================================================

ALTER TABLE trip_invitations ADD COLUMN IF NOT EXISTS link_member_id BIGINT;

-- Idempotent backfill: link the first unlinked "Bạn" member per trip to trips.owner_id
-- only when that trip does not already have a TripMember linked to trips.owner_id.
UPDATE trip_members
SET user_id = (
    SELECT t.owner_id FROM trips t WHERE t.id = trip_members.trip_id
)
WHERE user_id IS NULL
  AND name = 'Bạn'
  AND id IN (
      SELECT min_id FROM (
          SELECT MIN(tm2.id) AS min_id
          FROM trip_members tm2
          JOIN trips t2 ON t2.id = tm2.trip_id
          WHERE tm2.user_id IS NULL
            AND tm2.name = 'Bạn'
            AND NOT EXISTS (
                SELECT 1 FROM trip_members tm3
                WHERE tm3.trip_id = tm2.trip_id
                  AND tm3.user_id = t2.owner_id
            )
          GROUP BY tm2.trip_id
      ) sub
  );

-- Both PostgreSQL and H2 (MODE=PostgreSQL) allow multiple NULLs in a UNIQUE index on (trip_id, user_id),
-- so unlimited guest members (user_id IS NULL) are permitted while each account appears at most once per trip.
CREATE UNIQUE INDEX IF NOT EXISTS uk_trip_member_trip_user ON trip_members (trip_id, user_id);
