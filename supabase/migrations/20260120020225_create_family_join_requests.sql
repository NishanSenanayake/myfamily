/*
  # Create Family Join Requests System

  1. New Tables
    - `family_join_requests`
      - `id` (uuid, primary key)
      - `family_id` (uuid, references families)
      - `sender_id` (uuid, references auth.users) - user sending the invite
      - `recipient_email` (text) - email of person being invited
      - `status` (text) - 'pending', 'accepted', 'rejected'
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on `family_join_requests` table
    - Users can view requests sent to their email
    - Users can view requests they sent
    - Family members can create requests for their family
    - Users can update (accept/reject) requests sent to their email
*/

CREATE TABLE IF NOT EXISTS family_join_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id uuid REFERENCES families(id) ON DELETE CASCADE NOT NULL,
  sender_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  recipient_email text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE family_join_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view requests sent to their email"
  ON family_join_requests FOR SELECT
  TO authenticated
  USING (recipient_email = (SELECT email FROM auth.users WHERE id = auth.uid()));

CREATE POLICY "Users can view requests they sent"
  ON family_join_requests FOR SELECT
  TO authenticated
  USING (sender_id = auth.uid());

CREATE POLICY "Family members can send join requests"
  ON family_join_requests FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM family_members
      WHERE family_members.family_id = family_join_requests.family_id
      AND family_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update requests sent to their email"
  ON family_join_requests FOR UPDATE
  TO authenticated
  USING (recipient_email = (SELECT email FROM auth.users WHERE id = auth.uid()))
  WITH CHECK (recipient_email = (SELECT email FROM auth.users WHERE id = auth.uid()));

CREATE INDEX IF NOT EXISTS idx_family_join_requests_recipient_email ON family_join_requests(recipient_email);
CREATE INDEX IF NOT EXISTS idx_family_join_requests_sender_id ON family_join_requests(sender_id);
CREATE INDEX IF NOT EXISTS idx_family_join_requests_status ON family_join_requests(status);