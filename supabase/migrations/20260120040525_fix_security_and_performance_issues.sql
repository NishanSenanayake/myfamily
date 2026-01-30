/*
  # Fix Security and Performance Issues

  1. Performance Improvements
    - Add missing index for `sender_id` foreign key on `family_join_requests` table
    - Drop unused indexes to reduce database overhead:
      - `idx_check_ins_user_id` (not being utilized by queries)
      - `idx_families_created_by` (not being utilized by queries)
      - `idx_family_join_requests_family_id` (not being utilized by queries)
      - `idx_family_members_user_id` (not being utilized by queries)

  2. Notes
    - Adding index on sender_id improves query performance for join request lookups
    - Removing unused indexes reduces storage overhead and improves write performance
    - If these queries become needed in the future, indexes can be re-added

  3. Auth Configuration (Manual Steps Required)
    - Auth DB Connection Strategy: Switch to percentage-based allocation
    - Leaked Password Protection: Enable HaveIBeenPwned.org checking
    - These settings must be configured in the Supabase Dashboard under Project Settings
*/

-- Add missing index for sender_id foreign key
CREATE INDEX IF NOT EXISTS idx_family_join_requests_sender_id 
ON family_join_requests(sender_id);

-- Drop unused indexes
DROP INDEX IF EXISTS idx_check_ins_user_id;
DROP INDEX IF EXISTS idx_families_created_by;
DROP INDEX IF EXISTS idx_family_join_requests_family_id;
DROP INDEX IF EXISTS idx_family_members_user_id;