
-- Create public bucket for cube photos
INSERT INTO storage.buckets (id, name, public) VALUES ('cube-photos', 'cube-photos', true);

-- Users can upload their own photos (folder = user_id)
CREATE POLICY "Users can upload their own cube photos"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'cube-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Anyone can view cube photos (needed for share links)
CREATE POLICY "Anyone can view cube photos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'cube-photos');

-- Users can delete their own cube photos
CREATE POLICY "Users can delete their own cube photos"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'cube-photos' AND auth.uid()::text = (storage.foldername(name))[1]);
