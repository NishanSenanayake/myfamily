/*
  # Add Multiple Check-In Times Support

  1. Changes
    - Adds `checkin_times` JSONB column to store array of check-in time objects
    - Each object has: { time: "HH:MM", enabled: boolean, label: string }
    - Migrates existing `daily_checkin_time` to new format
    - Adds `avatar_url` column to profiles table for profile pictures
    - Keeps old column for backward compatibility during transition

  2. Data Migration
    - Converts existing single check-in time to array format with one enabled entry
    - Sets default profile picture as null

  3. Notes
    - Up to 3 check-in times can be configured
    - At least one check-in time is enabled by default
    - Profile pictures will be stored as custom avatar configurations
*/

-- Add new columns
ALTER TABLE user_settings 
ADD COLUMN IF NOT EXISTS checkin_times JSONB DEFAULT '[
  {"time": "09:00", "enabled": true, "label": "Morning"}
]'::jsonb;

ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS avatar_url TEXT;

-- Migrate existing data to new format
UPDATE user_settings
SET checkin_times = jsonb_build_array(
  jsonb_build_object(
    'time', to_char(daily_checkin_time, 'HH24:MI'),
    'enabled', true,
    'label', 'Morning'
  )
)
WHERE checkin_times = '[{"time": "09:00", "enabled": true, "label": "Morning"}]'::jsonb;

-- Add check constraint to ensure max 3 check-in times
ALTER TABLE user_settings
ADD CONSTRAINT check_max_checkin_times 
CHECK (jsonb_array_length(checkin_times) <= 3);

-- Add check constraint to ensure at least one check-in time
ALTER TABLE user_settings
ADD CONSTRAINT check_min_checkin_times 
CHECK (jsonb_array_length(checkin_times) >= 1);