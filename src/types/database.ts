/* ──────────────────────────────────────────────
   MemoryCube — Database Types
   Auto-mapped from Supabase schema.
   ────────────────────────────────────────────── */

export interface Event {
  id: string;
  owner_id: string | null;
  name: string;
  description: string | null;
  cluster_mode: string | null;
  share_token: string | null;
  contribute_enabled: boolean | null;
  created_at: string | null;
}

export interface EventInsert {
  id?: string;
  owner_id?: string | null;
  name: string;
  description?: string | null;
  cluster_mode?: string | null;
  share_token?: string | null;
  contribute_enabled?: boolean | null;
  created_at?: string | null;
}

export interface EventUpdate {
  id?: string;
  owner_id?: string | null;
  name?: string;
  description?: string | null;
  cluster_mode?: string | null;
  share_token?: string | null;
  contribute_enabled?: boolean | null;
  created_at?: string | null;
}

export interface Face {
  id: string;
  event_id: string | null;
  name: string;
  emoji: string | null;
  accent_colour: string | null;
  position: number | null;
  sub_description: string | null;
}

export interface FaceInsert {
  id?: string;
  event_id?: string | null;
  name: string;
  emoji?: string | null;
  accent_colour?: string | null;
  position?: number | null;
  sub_description?: string | null;
}

export interface FaceUpdate {
  id?: string;
  event_id?: string | null;
  name?: string;
  emoji?: string | null;
  accent_colour?: string | null;
  position?: number | null;
  sub_description?: string | null;
}

export interface Photo {
  id: string;
  event_id: string | null;
  face_id: string | null;
  contributor_id: string | null;
  contributor_name: string | null;
  storage_path: string;
  caption: string | null;
  lat: number | null;
  lon: number | null;
  taken_at: string | null;
  created_at: string | null;
}

export interface PhotoInsert {
  id?: string;
  event_id?: string | null;
  face_id?: string | null;
  contributor_id?: string | null;
  contributor_name?: string | null;
  storage_path: string;
  caption?: string | null;
  lat?: number | null;
  lon?: number | null;
  taken_at?: string | null;
  created_at?: string | null;
}

export interface PhotoUpdate {
  id?: string;
  event_id?: string | null;
  face_id?: string | null;
  contributor_id?: string | null;
  contributor_name?: string | null;
  storage_path?: string;
  caption?: string | null;
  lat?: number | null;
  lon?: number | null;
  taken_at?: string | null;
  created_at?: string | null;
}

export interface EventAccess {
  id: string;
  event_id: string | null;
  user_id: string | null;
  role: string;
  granted_via_token: string | null;
  granted_at: string | null;
}

export interface EventAccessInsert {
  id?: string;
  event_id?: string | null;
  user_id?: string | null;
  role: string;
  granted_via_token?: string | null;
  granted_at?: string | null;
}

export interface EventAccessUpdate {
  id?: string;
  event_id?: string | null;
  user_id?: string | null;
  role?: string;
  granted_via_token?: string | null;
  granted_at?: string | null;
}

/* Table name constants */
export const Tables = {
  events: 'events',
  faces: 'faces',
  photos: 'photos',
  event_access: 'event_access',
} as const;

export const StorageBuckets = {
  eventPhotos: 'event-photos',
} as const;
