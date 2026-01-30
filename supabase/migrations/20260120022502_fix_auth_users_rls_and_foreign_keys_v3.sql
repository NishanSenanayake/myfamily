/*
  # Fix RLS Policies and Foreign Keys for Join Requests

  1. Changes
    - Create a secure function to get current user's email
    - Drop and recreate RLS policies that were querying auth.users directly
    - Add foreign key from family_join_requests.sender_id to profiles.id
    
  2. Security
    - Use SECURITY DEFINER function to safely access auth.users
    - Maintain strict RLS policies with proper authentication checks
    
  3. Notes
    - Fixes "permission denied for table users" errors
    - Enables proper joins between join_requests and profiles
*/

-- Create a security definer function to get the current user's email
CREATE OR REPLACE FUNCTION get_current_user_email()
RETURNS text
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT email FROM auth.users WHERE id = auth.uid();
$$;

-- Drop all the existing join request policies to recreate them
DROP POLICY IF EXISTS "Users can view families for their join requests" ON families;
DROP POLICY IF EXISTS "Users can view senders of join requests" ON profiles;
DROP POLICY IF EXISTS "Users can view requests sent to their email" ON family_join_requests;
DROP POLICY IF EXISTS "Users can view requests they sent" ON family_join_requests;
DROP POLICY IF EXISTS "Users can update requests sent to their email" ON family_join_requests;

-- Recreate policies using the safe function
CREATE POLICY "Users can view families for their join requests"
  ON families FOR SELECT
  TO authenticated
  USING (
    id IN (
      SELECT family_id 
      FROM family_join_requests 
      WHERE recipient_email = get_current_user_email()
      AND status = 'pending'
    )
  );

CREATE POLICY "Users can view senders of join requests"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    id IN (
      SELECT sender_id 
      FROM family_join_requests 
      WHERE recipient_email = get_current_user_email()
      AND status = 'pending'
    )
  );

CREATE POLICY "Users can view requests sent to their email"
  ON family_join_requests FOR SELECT
  TO authenticated
  USING (recipient_email = get_current_user_email());

CREATE POLICY "Users can view requests they sent"
  ON family_join_requests FOR SELECT
  TO authenticated
  USING (sender_id = auth.uid());

CREATE POLICY "Users can update requests sent to their email"
  ON family_join_requests FOR UPDATE
  TO authenticated
  USING (recipient_email = get_current_user_email())
  WITH CHECK (recipient_email = get_current_user_email());

-- Add foreign key from family_join_requests.sender_id to profiles.id
ALTER TABLE family_join_requests
  DROP CONSTRAINT IF EXISTS family_join_requests_sender_id_fkey;

ALTER TABLE family_join_requests
  ADD CONSTRAINT family_join_requests_sender_id_fkey
  FOREIGN KEY (sender_id)
  REFERENCES profiles(id)
  ON DELETE CASCADE;