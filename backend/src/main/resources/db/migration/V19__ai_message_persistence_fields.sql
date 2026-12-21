-- Phase 14A Task 02: Persist AI assistant data cards, trip choices, and action proposal linkage
-- so reloading the page restores proposals with live status (PENDING/EXECUTED/CANCELLED/UNDONE/EXPIRED/SUPERSEDED)
-- and data cards without duplicate execution or duplicate credit deduction.

ALTER TABLE ai_assistant_messages
    ADD COLUMN IF NOT EXISTS data_cards_json TEXT;

ALTER TABLE ai_assistant_messages
    ADD COLUMN IF NOT EXISTS trip_choices_json TEXT;

ALTER TABLE ai_assistant_messages
    ADD COLUMN IF NOT EXISTS action_proposal_id VARCHAR(36);

CREATE INDEX IF NOT EXISTS idx_ai_asst_msg_proposal
    ON ai_assistant_messages (action_proposal_id);
