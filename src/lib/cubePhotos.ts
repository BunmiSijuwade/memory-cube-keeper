import { supabase } from "@/integrations/supabase/client";

export const CUBE_BUCKET = "cube-photos";
/** How long a photo link works, in seconds. Links are made fresh each time a cube is opened. */
export const PHOTO_LINK_SECONDS = 60 * 60;

/** Cubes saved before Dec 28, 2026 hold full public links; newer ones hold only the file path. Returns the path for both. */
export function toPhotoPath(saved: string): string | null {
  if (!/^https?:\/\//i.test(saved)) return saved || null;
  const match = saved.match(/\/storage\/v1\/object\/(?:public|sign)\/cube-photos\/([^?#]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

/** Short-lived links for photos the signed-in person owns, in the same order. Photos that can't be read are left out. */
export async function signPhotos(saved: string[] | null | undefined): Promise<string[]> {
  const paths = (saved ?? []).map(toPhotoPath).filter((p): p is string => !!p);
  if (paths.length === 0) return [];
  const { data, error } = await supabase.storage.from(CUBE_BUCKET).createSignedUrls(paths, PHOTO_LINK_SECONDS);
  if (error) {
    console.error("Failed to load photos:", error);
    return [];
  }
  return (data ?? []).filter((d) => !d.error && d.signedUrl).map((d) => d.signedUrl);
}
