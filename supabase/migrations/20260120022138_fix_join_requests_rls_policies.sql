/*
  # Fix RLS Policies for Join Requests Visibility

  1. Changes
    - Add policy to allow users to view family details for pending join requests
    - Add policy to allow users to view sender profiles for join requests they received
    
  2. Security
    - Users can only see family info if they have a pending join request to that family
    - Users can only see sender profiles if they received a join request from that sender
    - These policies are restrictive and only expose necessary information

  3. Notes
    - This fixes the issue where recipients couldn't view join request details
    - The join queries in NotificationsPanel require access to related family and profile data
*/

-- Allow users to view family info for families they have pending join requests to
CREATE POLICY "Users can view families for their join requests"
  ON families FOR SELECT
  TO authenticated
  USING (
    id IN (
      SELECT family_id 
      FROM family_join_requests 
      WHERE recipient_email = (SELECT email FROM auth.users WHERE id = auth.uid())
      AND status = 'pending'
    )
  );

-- Allow users to view sender profiles when they have join requests
CREATE POLICY "Users can view senders of join requests"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    id IN (
      SELECT sender_id 
      FROM family_join_requests 
      WHERE recipient_email = (SELECT email FROM auth.users WHERE id = auth.uid())
      AND status = 'pending'
    )
  );