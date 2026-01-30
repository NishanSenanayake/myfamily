/*
  # Add icon field to families table

  1. Changes
    - Add `icon` column to `families` table
      - Type: text
      - Optional field with default value
      - Stores emoji or icon identifier for the family
  
  2. Notes
    - Existing families will get the default icon (👨‍👩‍👧‍👦)
    - Users can customize this when creating or editing their family
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'families' AND column_name = 'icon'
  ) THEN
    ALTER TABLE families ADD COLUMN icon text DEFAULT '👨‍👩‍👧‍👦';
  END IF;
END $$;