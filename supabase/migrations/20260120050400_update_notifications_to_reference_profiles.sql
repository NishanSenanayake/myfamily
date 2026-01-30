/*
  # Update Notifications to Reference Profiles

  1. Changes
    - Drop the foreign keys that reference auth.users
    - Add new foreign keys that reference profiles table
    - This allows easier joins in queries
    
  2. Reasoning
    - Profiles table has 1:1 relationship with auth.users
    - Querying profiles is more convenient for the app
    - Keeps data model consistent with other tables
*/

-- Drop existing foreign keys
ALTER TABLE notifications 
DROP CONSTRAINT IF EXISTS notifications_user_id_fkey;

ALTER TABLE notifications 
DROP CONSTRAINT IF EXISTS notifications_related_user_id_fkey;

-- Add new foreign keys that reference profiles
ALTER TABLE notifications 
ADD CONSTRAINT notifications_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;

ALTER TABLE notifications 
ADD CONSTRAINT notifications_related_user_id_fkey 
FOREIGN KEY (related_user_id) REFERENCES profiles(id) ON DELETE CASCADE;