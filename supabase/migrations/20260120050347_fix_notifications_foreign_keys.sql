/*
  # Fix Notifications Foreign Key Constraints

  1. Changes
    - Add missing foreign key constraint for user_id (references auth.users)
    - Add missing foreign key constraint for related_user_id (references auth.users)
    
  2. Notes
    - These constraints were missing from the original migration
    - Both should reference auth.users as this table stores notification recipients and senders
*/

-- Add foreign key constraint for user_id if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'notifications_user_id_fkey'
    AND table_name = 'notifications'
  ) THEN
    ALTER TABLE notifications 
    ADD CONSTRAINT notifications_user_id_fkey 
    FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
  END IF;
END $$;

-- Add foreign key constraint for related_user_id if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'notifications_related_user_id_fkey'
    AND table_name = 'notifications'
  ) THEN
    ALTER TABLE notifications 
    ADD CONSTRAINT notifications_related_user_id_fkey 
    FOREIGN KEY (related_user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
  END IF;
END $$;