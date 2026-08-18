-- ============================================
-- SQL to fix Row Level Security (RLS) on storage bucket
-- Paste this whole script into your Supabase SQL Editor and run it.
-- ============================================

-- 1. First, make sure the bucket is registered in the storage.buckets table
INSERT INTO storage.buckets (id, name, public) 
VALUES ('togo-images', 'togo-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- 2. Drop old policies to avoid duplicates
DROP POLICY IF EXISTS "Allow public full access to togo-images" ON storage.objects;
DROP POLICY IF EXISTS "Allow public select to togo-images" ON storage.objects;
DROP POLICY IF EXISTS "Allow public insert to togo-images" ON storage.objects;
DROP POLICY IF EXISTS "Allow public update to togo-images" ON storage.objects;
DROP POLICY IF EXISTS "Allow public delete to togo-images" ON storage.objects;

-- 3. Allow anyone (including anonymous users) to view images
CREATE POLICY "Allow public select to togo-images" 
ON storage.objects FOR SELECT 
TO public 
USING (bucket_id = 'togo-images');

-- 4. Allow anyone (including anonymous users) to upload images
CREATE POLICY "Allow public insert to togo-images" 
ON storage.objects FOR INSERT 
TO public 
WITH CHECK (bucket_id = 'togo-images');

-- 5. Allow anyone to update their own images
CREATE POLICY "Allow public update to togo-images" 
ON storage.objects FOR UPDATE 
TO public 
USING (bucket_id = 'togo-images')
WITH CHECK (bucket_id = 'togo-images');

-- 6. Allow anyone to delete images
CREATE POLICY "Allow public delete to togo-images" 
ON storage.objects FOR DELETE 
TO public 
USING (bucket_id = 'togo-images');
