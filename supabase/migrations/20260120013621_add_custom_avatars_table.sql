/*
  # Add Custom Avatars Table

  1. New Tables
    - `custom_avatars`
      - `id` (uuid, primary key) - Unique identifier for the avatar
      - `user_id` (uuid, foreign key) - Reference to auth.users
      - `face_shape` (text) - Face shape selection (round, oval, square)
      - `skin_tone` (text) - Hex color for skin tone
      - `eyes` (text) - Eye style selection
      - `eye_color` (text) - Hex color for eyes
      - `mouth` (text) - Mouth style selection
      - `hair` (text) - Hair style selection
      - `hair_color` (text) - Hex color for hair
      - `accessory` (text) - Accessory selection
      - `clothing_color` (text) - Hex color for clothing
      - `created_at` (timestamptz) - Timestamp of creation
      - `updated_at` (timestamptz) - Timestamp of last update

  2. Security
    - Enable RLS on `custom_avatars` table
    - Add policy for users to read their own avatar
    - Add policy for users to insert their own avatar
    - Add policy for users to update their own avatar
    - Add policy for users to delete their own avatar
*/

CREATE TABLE IF NOT EXISTS custom_avatars (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  face_shape text NOT NULL DEFAULT 'round',
  skin_tone text NOT NULL DEFAULT '#FFD8B8',
  eyes text NOT NULL DEFAULT 'round',
  eye_color text NOT NULL DEFAULT '#2C3E50',
  mouth text NOT NULL DEFAULT 'smile',
  hair text NOT NULL DEFAULT 'short',
  hair_color text NOT NULL DEFAULT '#2C1B18',
  accessory text NOT NULL DEFAULT 'none',
  clothing_color text NOT NULL DEFAULT '#3498DB',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE custom_avatars ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own avatar"
  ON custom_avatars FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own avatar"
  ON custom_avatars FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own avatar"
  ON custom_avatars FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own avatar"
  ON custom_avatars FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_custom_avatars_updated_at BEFORE UPDATE ON custom_avatars
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
