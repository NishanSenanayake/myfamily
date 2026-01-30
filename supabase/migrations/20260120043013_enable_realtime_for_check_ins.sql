/*
  # Enable Realtime for Check-ins

  1. Changes
    - Enable real-time replication for the check_ins table
    - This allows clients to subscribe to INSERT events on check_ins
    - Required for instant notifications when family members check in

  2. Security
    - Real-time subscriptions still respect Row Level Security policies
    - Only family members who can SELECT from check_ins will receive updates
*/

-- Enable realtime for check_ins table
ALTER PUBLICATION supabase_realtime ADD TABLE check_ins;