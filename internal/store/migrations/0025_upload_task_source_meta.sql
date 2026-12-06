ALTER TABLE upload_tasks ADD COLUMN delete_source_on_success INTEGER NOT NULL DEFAULT 0;
ALTER TABLE upload_tasks ADD COLUMN source_parent_id TEXT NOT NULL DEFAULT '';
