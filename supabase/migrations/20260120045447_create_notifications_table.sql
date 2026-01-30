/*
  # Create Notifications Table

  1. New Tables
    - `notifications`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users) - recipient of the notification
      - `family_id` (uuid, references families)
      - `notification_type` (text) - type of notification (checkin, join_request, etc.)
      - `related_user_id` (uuid, nullable, references auth.users) - user who triggered the notification
      - `related_check_in_id` (uuid, nullable, references check_ins)
      - `message` (text) - notification message
      - `is_read` (boolean, default false)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS
    - Users can view their own notifications
    - Users can update their own notifications (mark as read)

  3. Indexes
    - Index on user_id and is_read for efficient querying
    - Index on created_at for sorting
*/

-- Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  family_id uuid REFERENCES families(id) ON DELETE CASCADE NOT NULL,
  notification_type text NOT NULL CHECK (notification_type IN ('checkin', 'join_request', 'event', 'other')),
  related_user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  related_check_in_id uuid REFERENCES check_ins(id) ON DELETE CASCADE,
  message text NOT NULL,
  is_read boolean DEFAULT false NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Add indexes
CREATE INDEX IF NOT EXISTS idx_notifications_user_read 
ON notifications(user_id, is_read);

CREATE INDEX IF NOT EXISTS idx_notifications_created_at 
ON notifications(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_notifications_family
ON notifications(family_id);

-- Enable RLS
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own notifications"
ON notifications
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications"
ON notifications
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own notifications"
ON notifications
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- Allow system to insert notifications (via triggers or functions)
-- Family members can create notifications for other family members
CREATE POLICY "Family members can create notifications"
ON notifications
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM family_members
    WHERE family_members.family_id = notifications.family_id
    AND family_members.user_id = auth.uid()
  )
);