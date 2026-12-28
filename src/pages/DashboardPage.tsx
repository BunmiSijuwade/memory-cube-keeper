import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Plus, Trash2 } from "lucide-react";
import NavBar from "@/components/NavBar";
import { CUBE_BUCKET, signPhotos, toPhotoPath } from "@/lib/cubePhotos";

interface Cube {
  id: string;
  name: string | null;
  photos: string[] | null;
  created_at: string | null;
}

const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [cubes, setCubes] = useState<Cube[]>([]);
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCubes = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        navigate("/");
        return;
      }

      const { data, error } = await supabase
        .from("cubes")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Failed to fetch cubes:", error);
      } else {
        const list = (data as Cube[]) || [];
        setCubes(list);
        const pairs = await Promise.all(
          list.map(async (c) => [c.id, (await signPhotos(c.photos?.slice(0, 1)))[0]] as const)
        );
        setThumbs(Object.fromEntries(pairs.filter(([, url]) => url)));
      }
      setLoading(false);
    };

    fetchCubes();
  }, [navigate]);

  const deleteCube = async (id: string) => {
    const paths = (cubes.find((c) => c.id === id)?.photos ?? []).map(toPhotoPath).filter((p): p is string => !!p);
    const { error } = await supabase.from("cubes").delete().eq("id", id);
    if (!error) {
      // Deleting a cube deletes its photos too.
      if (paths.length) {
        const { error: removeErr } = await supabase.storage.from(CUBE_BUCKET).remove(paths);
        if (removeErr) console.error("Failed to delete photos:", removeErr);
      }
      setCubes((prev) => prev.filter((c) => c.id !== id));
    }
  };

  return (
    <div className="relative z-10 min-h-screen px-4 pt-20 pb-12" style={{ background: "var(--mc-bg)" }}>
      <NavBar breadcrumb={[{ label: "HOME", path: "/" }, { label: "MY CUBES" }]} />
      <div style={{ maxWidth: 720, margin: "0 auto" }}>

        <div className="flex items-center justify-between mb-6">
          <h1
            className="font-heading"
            style={{ fontSize: 36, letterSpacing: 3, color: "var(--mc-text)" }}
          >
            MY CUBES
          </h1>
          <button
            onClick={() => navigate("/build")}
            className="mc-btn-primary flex items-center gap-2"
            style={{ padding: "8px 18px", fontSize: 11 }}
          >
            <Plus size={14} /> NEW CUBE
          </button>
        </div>

        {loading ? (
          <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: "var(--mc-muted)" }}>
            Loading...
          </p>
        ) : cubes.length === 0 ? (
          <div
            className="text-center"
            style={{
              padding: 48,
              border: "1px dashed rgba(192,132,252,0.2)",
              borderRadius: 14,
              background: "rgba(192,132,252,0.02)",
            }}
          >
            <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 12, color: "var(--mc-muted)", marginBottom: 12 }}>
              You haven't built any cube yet
            </p>
            <button
              onClick={() => navigate("/build")}
              className="mc-btn-primary"
              style={{ padding: "10px 24px", fontSize: 11 }}
            >
              BUILD YOUR FIRST CUBE →
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {cubes.map((cube) => {
              const thumb = thumbs[cube.id];
              return (
                <div
                  key={cube.id}
                  onClick={() => navigate(`/cube/${cube.id}`)}
                  className="cursor-pointer transition-all duration-150"
                  style={{
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(192,132,252,0.15)",
                    borderRadius: 12,
                    overflow: "hidden",
                  }}
                >
                  {/* Thumbnail */}
                  <div style={{ width: "100%", height: 160, background: "rgba(4,3,12,0.6)", overflow: "hidden" }}>
                    {thumb ? (
                      <img src={thumb} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    ) : (
                      <div className="flex items-center justify-center h-full" style={{ fontSize: 32 }}>⬛</div>
                    )}
                  </div>

                  <div className="flex items-center justify-between p-3">
                    <div>
                      <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 12, fontWeight: 700, color: "var(--mc-text)" }}>
                        {cube.name || "Untitled Cube"}
                      </p>
                      <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "var(--mc-muted)", marginTop: 2 }}>
                        {cube.photos?.length || 0} photos · {cube.created_at ? new Date(cube.created_at).toLocaleDateString() : ""}
                      </p>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); deleteCube(cube.id); }}
                      style={{ color: "var(--mc-muted)", padding: 4 }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
