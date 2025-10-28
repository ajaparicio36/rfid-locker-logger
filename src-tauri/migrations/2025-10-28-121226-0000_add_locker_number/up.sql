-- Add locker_number column to lockers table
-- SQLite doesn't support adding UNIQUE constraint directly, so we add the column first
ALTER TABLE lockers ADD COLUMN locker_number TEXT;

-- Create a unique index on locker_number (where it's not null)
CREATE UNIQUE INDEX idx_lockers_locker_number ON lockers(locker_number) WHERE locker_number IS NOT NULL;
