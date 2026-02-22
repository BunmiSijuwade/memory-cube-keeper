-- Tighten event_access insert to require authenticated user
DROP POLICY "event_access_insert" ON event_access;
CREATE POLICY "event_access_insert" ON event_access FOR INSERT WITH CHECK (
  auth.uid() IS NOT NULL AND user_id = auth.uid()
);