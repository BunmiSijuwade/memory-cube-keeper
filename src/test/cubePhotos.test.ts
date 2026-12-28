import { beforeEach, describe, expect, it, vi } from "vitest";

const createSignedUrls = vi.fn();
vi.mock("@/integrations/supabase/client", () => ({ supabase: { storage: { from: () => ({ createSignedUrls }) } } }));
import { PHOTO_LINK_SECONDS, signPhotos, toPhotoPath } from "@/lib/cubePhotos";

const old = "https://x.supabase.co/storage/v1/object/public/cube-photos/user/cube/a%20b.jpg";

describe("cube photos stay private", () => {
  beforeEach(() => createSignedUrls.mockReset());
  it("reads the path from old public links and new paths", () => {
    expect(toPhotoPath(old)).toBe("user/cube/a b.jpg");
    expect(toPhotoPath("user/cube/c.jpg")).toBe("user/cube/c.jpg");
    expect(toPhotoPath("https://example.com/x.jpg")).toBeNull();
  });
  it("asks for short-lived links and keeps the order", async () => {
    createSignedUrls.mockResolvedValue({ data: [{ signedUrl: "s1", error: null }, { signedUrl: "", error: "no" }, { signedUrl: "s3", error: null }], error: null });
    expect(await signPhotos([old, "u/c/2.jpg", "u/c/3.jpg"])).toEqual(["s1", "s3"]);
    expect(createSignedUrls).toHaveBeenCalledWith(["user/cube/a b.jpg", "u/c/2.jpg", "u/c/3.jpg"], PHOTO_LINK_SECONDS);
  });
  it("never falls back to a public link", async () => {
    createSignedUrls.mockResolvedValue({ data: null, error: new Error("denied") });
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await signPhotos([old])).toEqual([]);
    expect(await signPhotos(null)).toEqual([]);
  });
});
