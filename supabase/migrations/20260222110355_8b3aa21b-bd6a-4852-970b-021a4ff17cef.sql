-- TABLE 1: events
CREATE TABLE events (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id            uuid REFERENCES auth.users ON DELETE CASCADE,
  name                text NOT NULL,
  description         text,
  cluster_mode        text DEFAULT 'gps',
  share_token         text UNIQUE DEFAULT substring(gen_random_uuid()::text, 1, 12),
  contribute_enabled  boolean DEFAULT true,
  created_at          timestamptz DEFAULT now()
);

-- TABLE 2: faces
CREATE TABLE faces (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id        uuid REFERENCES events ON DELETE CASCADE,
  name            text NOT NULL,
  emoji           text,
  accent_colour   text DEFAULT '#C084FC',
  position        integer,
  sub_description text
);

-- TABLE 3: photos
CREATE TABLE photos (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id         uuid REFERENCES events ON DELETE CASCADE,
  face_id          uuid REFERENCES faces ON DELETE CASCADE,
  contributor_id   uuid REFERENCES auth.users,
  contributor_name text,
  storage_path     text NOT NULL,
  caption          text,
  lat              float8,
  lon              float8,
  taken_at         timestamptz,
  created_at       timestamptz DEFAULT now()
);

-- TABLE 4: event_access
CREATE TABLE event_access (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id           uuid REFERENCES events ON DELETE CASCADE,
  user_id            uuid REFERENCES auth.users,
  role               text NOT NULL,
  granted_via_token  text,
  granted_at         timestamptz DEFAULT now()
);

-- Enable Row Level Security on all tables
ALTER TABLE events       ENABLE ROW LEVEL SECURITY;
ALTER TABLE faces        ENABLE ROW LEVEL SECURITY;
ALTER TABLE photos       ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_access ENABLE ROW LEVEL SECURITY;

-- RLS: events
CREATE POLICY "events_select" ON events FOR SELECT USING (
  owner_id = auth.uid()
  OR id IN (SELECT event_id FROM event_access WHERE user_id = auth.uid())
);
CREATE POLICY "events_insert" ON events FOR INSERT WITH CHECK (owner_id = auth.uid());
CREATE POLICY "events_update" ON events FOR UPDATE USING (owner_id = auth.uid());
CREATE POLICY "events_delete" ON events FOR DELETE USING (owner_id = auth.uid());

-- RLS: faces
CREATE POLICY "faces_select" ON faces FOR SELECT USING (
  event_id IN (SELECT id FROM events)
);
CREATE POLICY "faces_insert" ON faces FOR INSERT WITH CHECK (
  event_id IN (SELECT id FROM events WHERE owner_id = auth.uid())
);

-- RLS: photos
CREATE POLICY "photos_select" ON photos FOR SELECT USING (
  event_id IN (SELECT id FROM events)
);
CREATE POLICY "photos_insert" ON photos FOR INSERT WITH CHECK (
  event_id IN (
    SELECT event_id FROM event_access
    WHERE user_id = auth.uid() AND role = 'contributor'
    UNION
    SELECT id FROM events WHERE owner_id = auth.uid()
  )
);
CREATE POLICY "photos_delete" ON photos FOR DELETE USING (
  contributor_id = auth.uid()
  OR event_id IN (SELECT id FROM events WHERE owner_id = auth.uid())
);

-- RLS: event_access
CREATE POLICY "event_access_select" ON event_access FOR SELECT USING (
  user_id = auth.uid()
  OR event_id IN (SELECT id FROM events WHERE owner_id = auth.uid())
);
CREATE POLICY "event_access_insert" ON event_access FOR INSERT WITH CHECK (true);

-- Storage bucket (private)
INSERT INTO storage.buckets (id, name, public) VALUES ('event-photos', 'event-photos', false);

CREATE POLICY "photos_upload" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'event-photos' AND auth.uid() IS NOT NULL
);
CREATE POLICY "photos_read" ON storage.objects FOR SELECT USING (
  bucket_id = 'event-photos' AND auth.uid() IS NOT NULL
);