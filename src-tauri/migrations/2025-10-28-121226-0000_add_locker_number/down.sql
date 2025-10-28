-- Remove unique index and locker_number column from lockers table
DROP INDEX IF EXISTS idx_lockers_locker_number;
ALTER TABLE lockers DROP COLUMN locker_number;
