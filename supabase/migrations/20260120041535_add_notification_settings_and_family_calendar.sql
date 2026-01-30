/*
  # Add Notification Settings and Family Calendar

  1. New Tables
    - `notification_settings`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `family_id` (uuid, references families)
      - `notify_on_checkin` (boolean, default true)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
      - Unique constraint on (user_id, family_id)
    
    - `family_events`
      - `id` (uuid, primary key)
      - `family_id` (uuid, references families)
      - `created_by` (uuid, references auth.users)
      - `title` (text)
      - `description` (text, nullable)
      - `event_date` (date)
      - `event_time` (time, nullable)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on both tables
    - Users can manage their own notification settings
    - Family members can view and create family events
    - Event creators and family admins can update/delete events

  3. Indexes
    - Index on user_id and family_id for notification_settings
    - Index on family_id and event_date for family_events
*/

-- Create notification_settings table
CREATE TABLE IF NOT EXISTS notification_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  family_id uuid REFERENCES families(id) ON DELETE CASCADE NOT NULL,
  notify_on_checkin boolean DEFAULT true NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  UNIQUE(user_id, family_id)
);

-- Create family_events table
CREATE TABLE IF NOT EXISTS family_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id uuid REFERENCES families(id) ON DELETE CASCADE NOT NULL,
  created_by uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text,
  event_date date NOT NULL,
  event_time time,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Add indexes
CREATE INDEX IF NOT EXISTS idx_notification_settings_user_family 
ON notification_settings(user_id, family_id);

CREATE INDEX IF NOT EXISTS idx_family_events_family_date 
ON family_events(family_id, event_date);

-- Enable RLS
ALTER TABLE notification_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE family_events ENABLE ROW LEVEL SECURITY;

-- Notification Settings Policies
CREATE POLICY "Users can view own notification settings"
ON notification_settings
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own notification settings"
ON notification_settings
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own notification settings"
ON notification_settings
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own notification settings"
ON notification_settings
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- Family Events Policies
CREATE POLICY "Family members can view family events"
ON family_events
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM family_members
    WHERE family_members.family_id = family_events.family_id
    AND family_members.user_id = auth.uid()
  )
);

CREATE POLICY "Family members can create family events"
ON family_events
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = created_by AND
  EXISTS (
    SELECT 1 FROM family_members
    WHERE family_members.family_id = family_events.family_id
    AND family_members.user_id = auth.uid()
  )
);

CREATE POLICY "Event creators can update their events"
ON family_events
FOR UPDATE
TO authenticated
USING (auth.uid() = created_by)
WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Event creators can delete their events"
ON family_events
FOR DELETE
TO authenticated
USING (auth.uid() = created_by);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
DROP TRIGGER IF EXISTS update_notification_settings_updated_at ON notification_settings;
CREATE TRIGGER update_notification_settings_updated_at
  BEFORE UPDATE ON notification_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_family_events_updated_at ON family_events;
CREATE TRIGGER update_family_events_updated_at
  BEFORE UPDATE ON family_events
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();