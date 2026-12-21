-- fork: 上游原编号 0026；与 fork 已入库的 0026 撞号，合并时顺延为 0028。
ALTER TABLE strm_tasks ADD COLUMN initial_scan_done INTEGER NOT NULL DEFAULT 0;

UPDATE strm_tasks SET initial_scan_done = 1;
