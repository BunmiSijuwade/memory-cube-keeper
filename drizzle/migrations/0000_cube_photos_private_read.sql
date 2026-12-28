DROP POLICY IF EXISTS "Anyone can view cube photos" ON storage.objects;

CREATE POLICY "Users can view their own cube photos"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'cube-photos' AND (auth.uid())::text = (storage.foldername(name))[1]);