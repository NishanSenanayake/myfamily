/*
  # Add New Avatar Features

  1. Changes
    - Add `eyebrows` column to custom_avatars table
    - Add `nose` column to custom_avatars table
    - Add `facial_hair` column to custom_avatars table
    - Add `clothing_style` column to custom_avatars table

  2. Notes
    - These columns enable more detailed avatar customization
    - Default values are set to match the avatar creator defaults
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'custom_avatars' AND column_name = 'eyebrows'
  ) THEN
    ALTER TABLE custom_avatars ADD COLUMN eyebrows text NOT NULL DEFAULT 'straight';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'custom_avatars' AND column_name = 'nose'
  ) THEN
    ALTER TABLE custom_avatars ADD COLUMN nose text NOT NULL DEFAULT 'button';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'custom_avatars' AND column_name = 'facial_hair'
  ) THEN
    ALTER TABLE custom_avatars ADD COLUMN facial_hair text NOT NULL DEFAULT 'none';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'custom_avatars' AND column_name = 'clothing_style'
  ) THEN
    ALTER TABLE custom_avatars ADD COLUMN clothing_style text NOT NULL DEFAULT 'tshirt';
  END IF;
END $$;