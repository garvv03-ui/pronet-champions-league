-- ============================================================
-- ProNet Champions League - Storage Buckets
-- Migration: 005_storage_buckets.sql
-- ============================================================

-- Activity Proofs Bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'activity-proofs',
  'activity-proofs',
  true,
  10485760,
  ARRAY[
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'application/pdf'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Profile Pictures Bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'profile-pictures',
  'profile-pictures',
  true,
  5242880,
  ARRAY[
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- ============================================================
-- STORAGE RLS POLICIES
-- ============================================================

-- Activity Proofs: authenticated users can upload to their own folder
CREATE POLICY "activity_proofs_upload_own"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'activity-proofs' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Activity Proofs: public read
CREATE POLICY "activity_proofs_public_read"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'activity-proofs');

-- Activity Proofs: owner or admin can delete
CREATE POLICY "activity_proofs_delete_own"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'activity-proofs' AND (
    (storage.foldername(name))[1] = auth.uid()::text OR
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid()
      AND role IN ('admin', 'super_admin')
    )
  )
);

-- Profile Pictures: authenticated users can upload to own folder
CREATE POLICY "profile_pictures_upload_own"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'profile-pictures' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Profile Pictures: public read
CREATE POLICY "profile_pictures_public_read"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'profile-pictures');

-- Profile Pictures: owner can update/delete
CREATE POLICY "profile_pictures_update_own"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'profile-pictures' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "profile_pictures_delete_own"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'profile-pictures' AND
  (storage.foldername(name))[1] = auth.uid()::text
);