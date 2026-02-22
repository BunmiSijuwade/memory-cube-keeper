import React, { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { useCube, CubeFace } from "@/context/CubeContext";
import { paintArt, PaletteKey } from "@/lib/artEngine";
import { supabase } from "@/integrations/supabase/client";
import { Share2 } from "lucide-react";

/* ── Palette mapping for art engine ── */
const PALETTE_MAP: PaletteKey[] = ["urban", "nature", "night", "people", "travel", "cafe"];

const CubePage: React.FC = () => {
  const { faces } = useCube();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedFace, setSelectedFace] = useState<CubeFace | null>(null);
  const faceMeshesRef = useRef<THREE.Mesh[]>([]);
  const cubeGroupRef = useRef<THREE.Group | null>(null);

  /* ── Generate textures for faces ── */
  const generateFaceTexture = useCallback((face: CubeFace, index: number): THREE.Texture => {
    const artCanvas = document.createElement("canvas");
    artCanvas.width = 512;
    artCanvas.height = 512;

    if (face.photoUrls.length > 0) {
      // If face has photos, paint art as placeholder (photos load async)
      paintArt(artCanvas, index * 137 + 42, PALETTE_MAP[index % PALETTE_MAP.length]);
      // Draw face label overlay
      const ctx = artCanvas.getContext("2d")!;
      ctx.fillStyle = "rgba(4,3,12,0.5)";
      ctx.fillRect(0, artCanvas.height - 80, artCanvas.width, 80);
      ctx.font = "bold 24px 'Space Mono', monospace";
      ctx.fillStyle = "#E2D8F5";
      ctx.textAlign = "center";
      ctx.fillText(face.emoji + " " + face.name, artCanvas.width / 2, artCanvas.height - 40);
    } else {
      paintArt(artCanvas, index * 137 + 42, PALETTE_MAP[index % PALETTE_MAP.length]);
      const ctx = artCanvas.getContext("2d")!;
      ctx.font = "bold 28px 'Space Mono', monospace";
      ctx.fillStyle = face.accentColour;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(face.emoji, artCanvas.width / 2, artCanvas.height / 2 - 20);
      ctx.font = "bold 18px 'Space Mono', monospace";
      ctx.fillStyle = "#E2D8F5";
      ctx.fillText(face.name, artCanvas.width / 2, artCanvas.height / 2 + 20);
    }

    const texture = new THREE.CanvasTexture(artCanvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  /* ── Three.js setup ── */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x04030c, 1);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 200);
    camera.position.set(0, 0, 5.5);

    scene.add(new THREE.AmbientLight(0xffffff, 0.35));
    const dl1 = new THREE.DirectionalLight(0x9b5de5, 1.1);
    dl1.position.set(5, 8, 5);
    scene.add(dl1);
    const dl2 = new THREE.DirectionalLight(0xc084fc, 0.5);
    dl2.position.set(-4, -3, 4);
    scene.add(dl2);
    const pl = new THREE.PointLight(0xc084fc, 1.0, 20);
    scene.add(pl);

    // Stars
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(2400 * 3);
    for (let i = 0; i < starPos.length; i++) starPos[i] = (Math.random() - 0.5) * 180;
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    scene.add(
      new THREE.Points(
        starGeo,
        new THREE.PointsMaterial({ color: 0xffb7c5, size: 0.055, transparent: true, opacity: 0.25 })
      )
    );

    const cubeG = new THREE.Group();
    cubeGroupRef.current = cubeG;
    const SZ = 1.72,
      HL = SZ / 2;
    const faceConfigs = [
      { pos: [HL, 0, 0], rot: [0, Math.PI / 2, 0] },
      { pos: [-HL, 0, 0], rot: [0, -Math.PI / 2, 0] },
      { pos: [0, HL, 0], rot: [-Math.PI / 2, 0, 0] },
      { pos: [0, -HL, 0], rot: [Math.PI / 2, 0, 0] },
      { pos: [0, 0, HL], rot: [0, 0, 0] },
      { pos: [0, 0, -HL], rot: [0, Math.PI, 0] },
    ];

    const faceMeshes = faceConfigs.map(({ pos, rot }, i) => {
      const mat = new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.1 });
      // Apply texture from faces context
      if (faces[i]) {
        mat.map = generateFaceTexture(faces[i], i);
      } else {
        // Generate procedural art for empty faces
        const artCanvas = document.createElement("canvas");
        artCanvas.width = 512;
        artCanvas.height = 512;
        paintArt(artCanvas, i * 137 + 42, PALETTE_MAP[i % PALETTE_MAP.length]);
        mat.map = new THREE.CanvasTexture(artCanvas);
      }
      const m = new THREE.Mesh(new THREE.PlaneGeometry(SZ, SZ), mat);
      m.position.set(pos[0], pos[1], pos[2]);
      m.rotation.set(rot[0], rot[1], rot[2]);
      cubeG.add(m);
      return m;
    });
    faceMeshesRef.current = faceMeshes;

    // Edges
    const edgeMat = new THREE.LineBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.2 });
    cubeG.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(SZ, SZ, SZ)), edgeMat));

    // Corner dots
    const dotGeo = new THREE.SphereGeometry(0.034, 6, 6);
    (
      [
        [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
        [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
      ] as [number, number, number][]
    ).forEach((p) => {
      const d = new THREE.Mesh(dotGeo, new THREE.MeshBasicMaterial({ color: 0xc084fc }));
      d.position.set(p[0] * HL, p[1] * HL, p[2] * HL);
      cubeG.add(d);
    });
    cubeG.rotation.set(0.25, 0.4, 0);
    scene.add(cubeG);

    // Drag
    let isDragging = false,
      prevX = 0,
      prevY = 0,
      velX = 0,
      velY = 0;
    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      velX = velY = 0;
    };
    const onMouseUp = () => {
      isDragging = false;
    };
    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      velX = (e.clientY - prevY) * 0.007;
      velY = (e.clientX - prevX) * 0.007;
      cubeG.rotation.x += velX;
      cubeG.rotation.y += velY;
      prevX = e.clientX;
      prevY = e.clientY;
    };

    // Touch support
    const onTouchStart = (e: TouchEvent) => {
      isDragging = true;
      prevX = e.touches[0].clientX;
      prevY = e.touches[0].clientY;
      velX = velY = 0;
    };
    const onTouchEnd = () => {
      isDragging = false;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!isDragging) return;
      velX = (e.touches[0].clientY - prevY) * 0.007;
      velY = (e.touches[0].clientX - prevX) * 0.007;
      cubeG.rotation.x += velX;
      cubeG.rotation.y += velY;
      prevX = e.touches[0].clientX;
      prevY = e.touches[0].clientY;
    };

    canvas.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
    window.addEventListener("mousemove", onMouseMove);
    canvas.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("touchmove", onTouchMove, { passive: true });

    // Click to select face
    const onClick = (e: MouseEvent) => {
      const mouse = new THREE.Vector2(
        (e.clientX / window.innerWidth) * 2 - 1,
        -(e.clientY / window.innerHeight) * 2 + 1
      );
      const ray = new THREE.Raycaster();
      ray.setFromCamera(mouse, camera);
      const hits = ray.intersectObjects(faceMeshes);
      if (hits.length) {
        const idx = faceMeshes.indexOf(hits[0].object as any);
        if (idx >= 0 && faces[idx]) setSelectedFace(faces[idx]);
      }
    };
    canvas.addEventListener("click", onClick);

    // Animate
    let animId: number;
    const clock = { t: 0, last: Date.now() };
    function animate() {
      animId = requestAnimationFrame(animate);
      const now = Date.now();
      const dt = Math.min((now - clock.last) / 1000, 0.05);
      clock.last = now;
      clock.t += dt;
      if (!isDragging) {
        velX *= 0.93;
        velY *= 0.93;
        cubeG.rotation.x += velX;
        cubeG.rotation.y += velY + 0.003;
      }
      pl.position.set(Math.sin(clock.t * 0.35) * 5, Math.cos(clock.t * 0.28) * 4, 3);
      renderer.render(scene, camera);
    }
    animate();

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(animId);
      canvas.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      window.removeEventListener("mousemove", onMouseMove);
      canvas.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchmove", onTouchMove);
      canvas.removeEventListener("click", onClick);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
    };
  }, [faces, generateFaceTexture]);

  /* ── Realtime subscription ── */
  useEffect(() => {
    const channel = supabase
      .channel("photos-realtime")
      .on(
        "postgres_changes" as any,
        { event: "INSERT", schema: "public", table: "photos" },
        async (payload: any) => {
          if (!payload.new?.storage_path || !payload.new?.face_id) return;
          const { data } = await supabase.storage
            .from("event-photos")
            .createSignedUrl(payload.new.storage_path, 3600);
          if (data?.signedUrl) {
            const faceIdx = faces.findIndex((f) => f.id === payload.new.face_id);
            if (faceIdx >= 0 && faceMeshesRef.current[faceIdx]) {
              const loader = new THREE.TextureLoader();
              loader.load(data.signedUrl, (texture) => {
                const mesh = faceMeshesRef.current[faceIdx];
                (mesh.material as THREE.MeshStandardMaterial).map = texture;
                (mesh.material as THREE.MeshStandardMaterial).needsUpdate = true;
              });
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [faces]);

  const activeFace = selectedFace || (faces.length > 0 ? faces[0] : null);
  const maxPhotos = Math.max(...faces.map((f) => f.photoUrls.length), 1);

  return (
    <div style={{ background: "var(--mc-bg)", minHeight: "100vh" }}>
      {/* Three.js canvas */}
      <canvas
        ref={canvasRef}
        style={{ position: "fixed", inset: 0, zIndex: 1, display: "block" }}
      />

      {/* ── TOPBAR ── */}
      <header
        className="mc-panel fixed top-0 left-0 right-0 flex items-center justify-between px-5"
        style={{ height: 50, zIndex: 100, borderBottom: "1px solid var(--mc-border)" }}
      >
        <span className="font-logo" style={{ fontSize: 15 }}>
          MemoryCube
        </span>

        {/* Breadcrumb */}
        <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 8, letterSpacing: 2 }}>
          <span style={{ color: "var(--mc-muted)" }}>MY CUBE</span>
          {activeFace && (
            <>
              <span style={{ color: "var(--mc-muted)", margin: "0 6px" }}>›</span>
              <span style={{ color: "var(--mc-accent)" }}>{activeFace.name.toUpperCase()}</span>
            </>
          )}
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-3">
          <div
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 7,
              letterSpacing: 2,
              color: "var(--mc-green)",
              padding: "4px 10px",
              borderRadius: 10,
              border: "1px solid rgba(61,255,192,0.2)",
              background: "var(--mc-green-dim)",
            }}
          >
            OWNER
          </div>
          <button
            style={{
              background: "none",
              border: "1px solid var(--mc-border)",
              borderRadius: 8,
              padding: 6,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
            }}
          >
            <Share2 size={14} style={{ color: "var(--mc-muted)" }} />
          </button>
        </div>
      </header>

      {/* ── LEFT PANEL ── */}
      <aside
        className="mc-panel fixed left-0 overflow-y-auto"
        style={{
          top: 50,
          bottom: 0,
          width: 240,
          zIndex: 50,
          borderRight: "1px solid var(--mc-border)",
          padding: "16px 0",
        }}
      >
        <p
          className="label-text px-4 mb-3"
          style={{ fontSize: 7, letterSpacing: 3 }}
        >
          YOUR CUBE · {faces.length} FACES
        </p>

        {faces.map((face) => {
          const isActive = activeFace?.id === face.id;
          const barWidth = (face.photoUrls.length / maxPhotos) * 100;
          return (
            <button
              key={face.id}
              onClick={() => setSelectedFace(face)}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-left transition-all duration-150"
              style={{
                background: isActive ? "rgba(192,132,252,0.08)" : "transparent",
                border: "none",
                cursor: "pointer",
              }}
            >
              {/* Mini canvas thumbnail */}
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 6,
                  background: "var(--mc-surface2)",
                  border: "1px solid var(--mc-border)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 16,
                  flexShrink: 0,
                }}
              >
                {face.emoji}
              </div>
              <div className="flex-1" style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontFamily: "'Space Mono', monospace",
                    fontSize: 8.5,
                    fontWeight: 700,
                    color: "var(--mc-text)",
                    marginBottom: 2,
                  }}
                >
                  {face.name}
                </div>
                <div
                  style={{
                    fontFamily: "'Space Mono', monospace",
                    fontSize: 7,
                    color: "var(--mc-muted)",
                    marginBottom: 4,
                  }}
                >
                  {face.photoUrls.length} photos
                </div>
                {/* Accent progress bar */}
                <div
                  style={{
                    height: 2,
                    borderRadius: 1,
                    background: "rgba(255,255,255,0.04)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${barWidth}%`,
                      background: face.accentColour,
                      borderRadius: 1,
                      transition: "width 0.3s ease",
                    }}
                  />
                </div>
              </div>
            </button>
          );
        })}

        {faces.length === 0 && (
          <p
            className="px-4 mt-4"
            style={{ fontFamily: "'Space Mono', monospace", fontSize: 8, color: "var(--mc-muted)" }}
          >
            No faces yet. Upload photos at /build to create your cube.
          </p>
        )}
      </aside>

      {/* ── RIGHT PANEL ── */}
      <aside
        className="mc-panel fixed right-0 overflow-y-auto"
        style={{
          top: 50,
          bottom: 0,
          width: 240,
          zIndex: 50,
          borderLeft: "1px solid var(--mc-border)",
          padding: 16,
        }}
      >
        {activeFace ? (
          <>
            <p className="label-text mb-1" style={{ fontSize: 7, letterSpacing: 3 }}>
              ACTIVE FACE
            </p>
            <h2
              className="font-heading"
              style={{
                fontSize: 28,
                letterSpacing: 2,
                color: activeFace.accentColour,
                marginBottom: 4,
              }}
            >
              {activeFace.emoji} {activeFace.name}
            </h2>

            {/* 3×3 photo grid */}
            <div
              className="grid grid-cols-3 gap-1.5 mt-4"
            >
              {Array.from({ length: 9 }).map((_, i) => {
                const url = activeFace.photoUrls[i];
                return (
                  <div
                    key={i}
                    style={{
                      aspectRatio: "1",
                      borderRadius: 6,
                      background: url ? `url(${url}) center/cover` : "var(--mc-surface2)",
                      border: "1px solid var(--mc-border)",
                      cursor: url ? "pointer" : "default",
                    }}
                  />
                );
              })}
            </div>

            {/* Enter button */}
            <button
              className="mc-btn-primary w-full mt-4"
              style={{ padding: "12px 20px" }}
            >
              ENTER THIS MEMORY →
            </button>

            {/* Photo count */}
            <p
              className="mt-3"
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 8,
                color: "var(--mc-muted)",
              }}
            >
              {activeFace.photoUrls.length} photos in this face
            </p>
          </>
        ) : (
          <p
            style={{ fontFamily: "'Space Mono', monospace", fontSize: 8, color: "var(--mc-muted)" }}
          >
            Select a face to see details.
          </p>
        )}
      </aside>

      {/* ── HUD HINTS ── */}
      <div
        className="fixed flex gap-2"
        style={{
          bottom: 20,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 50,
        }}
      >
        {["DRAG rotate", "CLICK select", "DBL drill in"].map((hint) => (
          <div
            key={hint}
            style={{
              background: "rgba(4,3,12,0.8)",
              border: "1px solid var(--mc-border)",
              fontFamily: "'Space Mono', monospace",
              fontSize: 7,
              color: "var(--mc-muted)",
              borderRadius: 10,
              padding: "5px 12px",
              letterSpacing: 1,
            }}
          >
            {hint}
          </div>
        ))}
      </div>
    </div>
  );
};

export default CubePage;
