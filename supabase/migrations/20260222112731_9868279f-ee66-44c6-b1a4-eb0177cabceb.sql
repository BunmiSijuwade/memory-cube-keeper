-- Allow anyone (including anon) to look up events by share_token
CREATE POLICY "events_select_by_token" ON events FOR SELECT USING (
  share_token IS NOT NULL
);

-- Drop and recreate faces_select to include event_access check
DROP POLICY "faces_select" ON faces;
CREATE POLICY "faces_select" ON faces FOR SELECT USING (
  event_id IN (
    SELECT id FROM events WHERE owner_id = auth.uid()
    UNION
    SELECT event_id FROM event_access WHERE user_id = auth.uid()
    UNION
    SELECT id FROM events WHERE share_token IS NOT NULL
  )
);

-- Drop and recreate photos_select similarly
DROP POLICY "photos_select" ON photos;
CREATE POLICY "photos_select" ON photos FOR SELECT USING (
  event_id IN (
    SELECT id FROM events WHERE owner_id = auth.uid()
    UNION
    SELECT event_id FROM event_access WHERE user_id = auth.uid()
    UNION
    SELECT id FROM events WHERE share_token IS NOT NULL
  )
);