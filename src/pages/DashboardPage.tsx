import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Plus, Trash2 } from "lucide-react";

interface Cube {
  id: string;
  name: string | null;
  photos: string[] | null;
  created_at: string | null;
}

const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [cubes, setCubes] = useState<Cube[]>([]);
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
        setCubes((data as Cube[]) || []);
      }
      setLoading(false);
    };

    fetchCubes();
  }, [navigate]);

  const deleteCube = async (id: string) => {
    const { error } = await supabase.from("cubes").delete().eq("id", id);
    if (!error) {
      setCubes((prev) => prev.filter((c) => c.id !== id));
    }
  };

  return (
    <div className="relative z-10 min-h-screen px-4 py-12" style={{ background: "var(--mc-bg)" }}>
      <div style={{ maxWidth: 720, margin: "0 auto" }}>
        <p className="font-logo mb-8 text-center cursor-pointer" style={{ fontSize: 18 }} onClick={() => navigate("/")}>MemoryCube</p>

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
              const thumb = cube.photos?.[0];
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
