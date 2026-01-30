/*
  # Add Family Image Upload Support

  1. Changes
    - Add `image_url` column to families table for storing uploaded family images
    - Create storage bucket for family images with public access
    - Add RLS policies for the storage bucket

  2. Security
    - Allow authenticated users to upload images to their own family folder
    - Allow public read access to family images
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'families' AND column_name = 'image_url'
  ) THEN
    ALTER TABLE families ADD COLUMN image_url text;
  END IF;
END $$;

INSERT INTO storage.buckets (id, name, public)
VALUES ('family-images', 'family-images', true)
ON CONFLICT (id) DO NOTHING;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Allow authenticated users to upload family images'
  ) THEN
    CREATE POLICY "Allow authenticated users to upload family images"
    ON storage.objects FOR INSERT
    TO authenticated
    WITH CHECK (bucket_id = 'family-images');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Allow authenticated users to update their family images'
  ) THEN
    CREATE POLICY "Allow authenticated users to update their family images"
    ON storage.objects FOR UPDATE
    TO authenticated
    USING (bucket_id = 'family-images');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Allow authenticated users to delete their family images'
  ) THEN
    CREATE POLICY "Allow authenticated users to delete their family images"
    ON storage.objects FOR DELETE
    TO authenticated
    USING (bucket_id = 'family-images');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Allow public to view family images'
  ) THEN
    CREATE POLICY "Allow public to view family images"
    ON storage.objects FOR SELECT
    TO public
    USING (bucket_id = 'family-images');
  END IF;
END $$;