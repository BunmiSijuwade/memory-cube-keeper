import React, { useEffect, useRef, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import * as THREE from "three";
import { useCube, CubeFace } from "@/context/CubeContext";
import { paintArt, PaletteKey } from "@/lib/artEngine";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Share2 } from "lucide-react";
import ShareModal from "@/components/ShareModal";
import Lightbox, { LightboxPhoto } from "@/components/Lightbox";
import PermissionBadge from "@/components/PermissionBadge";
import ContributorBanner from "@/components/ContributorBanner";
import ContributorsPanel from "@/components/ContributorsPanel";

/* ── Palette mapping ── */
const PALETTE_MAP: PaletteKey[] = ["urban", "nature", "night", "people", "travel", "cafe"];

/* ── Cluster modes ── */
const CLUSTER_MODES = [
  { key: "neighbourhood", emoji: "📍", label: "NEIGHBOURHOOD", accent: "#C084FC" },
  { key: "mood", emoji: "🎭", label: "MOOD", accent: "#FF6B9D" },
  { key: "food", emoji: "🍜", label: "FOOD", accent: "#FCD34D" },
  { key: "time", emoji: "🌅", label: "TIME OF DAY", accent: "#5BA8FF" },
  { key: "people", emoji: "🫂", label: "PEOPLE", accent: "#3DFFC0" },
] as const;

/* ── Demo faces fallback ── */
const DEMO_FACES: CubeFace[] = [
  { id: "demo-1", name: "SHINJUKU",  emoji: "🏙️", accentColour: "#C084FC", position: 0, photoUrls: [] },
  { id: "demo-2", name: "ASAKUSA",   emoji: "⛩️", accentColour: "#FF7A3D", position: 1, photoUrls: [] },
  { id: "demo-3", name: "SHIBUYA",   emoji: "🚦", accentColour: "#5BA8FF", position: 2, photoUrls: [] },
  { id: "demo-4", name: "YANAKA",    emoji: "🐱", accentColour: "#3DFFC0", position: 3, photoUrls: [] },
  { id: "demo-5", name: "AKIHABARA", emoji: "🎮", accentColour: "#FCD34D", position: 4, photoUrls: [] },
  { id: "demo-6", name: "HAMARIKYU", emoji: "🌸", accentColour: "#FF6B9D", position: 5, photoUrls: [] },
];

/* ── Drill-in scale frames ── */
const SCALE_FRAMES = [1.0, 1.28, 1.62, 1.95, 2.22, 2.42, 2.54, 2.60];
const REVERSE_FRAMES = [...SCALE_FRAMES].reverse();

/* ── Generate mock sub-faces for drill-in ── */
function generateSubFaces(parentFace: CubeFace): CubeFace[] {
  const subNames = ["Detail A", "Detail B", "Detail C", "Detail D", "Detail E", "Detail F"];
  const emojis = ["✨", "🔮", "💎", "🎯", "🌀", "⚡"];
  const colours = ["#C084FC", "#3DFFC0", "#5BA8FF", "#FF6B9D", "#FCD34D", "#FF7A3D"];
  return subNames.map((name, i) => ({
    id: crypto.randomUUID(),
    name: `${parentFace.name} / ${name}`,
    emoji: emojis[i],
    accentColour: colours[i],
    position: i,
    photoUrls: parentFace.photoUrls.length > 0
      ? parentFace.photoUrls.slice(i, i + 2)
      : [],
  }));
}

const CubePage: React.FC = () => {
  const { id: cubeId } = useParams<{ id: string }>();
  const { faces: ctxFaces } = useCube();

  /* ── DB-loaded photo URLs ── */
  const [dbPhotoUrls, setDbPhotoUrls] = useState<string[]>([]);
  const [dbCubeName, setDbCubeName] = useState("");
  const [dbLoading, setDbLoading] = useState(!!cubeId);

  /* Fetch cube from DB when cubeId is present */
  useEffect(() => {
    if (!cubeId) { setDbLoading(false); return; }
    const fetchCube = async () => {
      const { data, error } = await supabase
        .from("cubes")
        .select("*")
        .eq("id", cubeId)
        .single();
      if (error || !data) {
        console.error("Failed to fetch cube:", error);
        toast.error("Cube not found");
        setDbLoading(false);
        return;
      }
      const cube = data as any;
      setDbCubeName(cube.name || "");
      setDbPhotoUrls(cube.photos || []);
      setDbLoading(false);
    };
    fetchCube();
  }, [cubeId]);

  /* Build faces from DB photos or context */
  const buildFacesFromPhotos = useCallback((urls: string[]): CubeFace[] => {
    const faceNames = ["Front", "Back", "Left", "Right", "Top", "Bottom"];
    const emojis = ["🌅", "🏔️", "🌊", "🌸", "🌙", "⭐"];
    const colours = ["#C084FC", "#3DFFC0", "#5BA8FF", "#FF6B9D", "#FCD34D", "#FF7A3D"];
    return faceNames.map((name, i) => ({
      id: crypto.randomUUID(),
      name,
      emoji: emojis[i],
      accentColour: colours[i],
      position: i,
      photoUrls: urls.slice(
        Math.floor((i / 6) * urls.length),
        Math.floor(((i + 1) / 6) * urls.length)
      ),
    }));
  }, []);

  const faces = dbPhotoUrls.length > 0
    ? buildFacesFromPhotos(dbPhotoUrls)
    : ctxFaces.length > 0
    ? ctxFaces
    : DEMO_FACES;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedFace, setSelectedFace] = useState<CubeFace | null>(null);
  const faceMeshesRef = useRef<THREE.Mesh[]>([]);
  const cubeGroupRef = useRef<THREE.Group | null>(null);
  const edgeMatRef = useRef<THREE.LineBasicMaterial | null>(null);
  const plRef = useRef<THREE.PointLight | null>(null);
  const isDrillingRef = useRef(false);

  /* ── Depth navigation state ── */
  const [depth, setDepth] = useState(0);
  const [breadcrumb, setBreadcrumb] = useState<{ name: string; faces: CubeFace[] }[]>([]);
  const [currentFaces, setCurrentFaces] = useState<CubeFace[]>(faces);
  const [activeCluster, setActiveCluster] = useState("neighbourhood");
  const [shareOpen, setShareOpen] = useState(false);
  const [cubeOpacity, setCubeOpacity] = useState(1);

  /* New state for lightbox, contributors panel, role */
  const [lightboxPhotos, setLightboxPhotos] = useState<LightboxPhoto[]>([]);
  const [lightboxIdx, setLightboxIdx] = useState(-1);
  const [userRole] = useState<"owner" | "contributor" | "viewer">("owner");
  const [contributorsPanelOpen, setContributorsPanelOpen] = useState(false);
  const [contributors, setContributors] = useState<{ id: string; name: string; photoCount: number }[]>([
    { id: "1", name: "Alice Chen", photoCount: 12 },
    { id: "2", name: "Bob Kim", photoCount: 8 },
  ]);

  /* Story panel state */
  const [storyOpen, setStoryOpen] = useState(false);
  const [storyLoading, setStoryLoading] = useState(false);
  const [storyText, setStoryText] = useState("");
  const [storyFaceName, setStoryFaceName] = useState("");

  // Sync root faces from context or DB
  useEffect(() => {
    if (depth === 0) setCurrentFaces(faces);
  }, [faces, depth]);

  /* ── Generate textures for faces ── */
  const generateFaceTexture = useCallback((face: CubeFace, index: number): THREE.Texture => {
    const SZ = 512;
    const cv = document.createElement("canvas");
    cv.width = SZ; cv.height = SZ;
    const ctx = cv.getContext("2d")!;

    // Background gradient using art engine
    paintArt(cv, index * 137 + 42, PALETTE_MAP[index % PALETTE_MAP.length]);

    // Darken for readability
    ctx.fillStyle = "rgba(4,3,12,0.55)";
    ctx.fillRect(0, 0, SZ, SZ);

    // 3x3 grid
    const cellW = SZ / 3, cellH = SZ / 3;
    let photoIdx = 0;
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const x = col * cellW, y = row * cellH;
        if (row === 1 && col === 1) {
          // Centre label cell
          ctx.fillStyle = "rgba(0,0,0,0.75)";
          ctx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4);
          ctx.strokeStyle = face.accentColour + "66";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x + 2, y + 2, cellW - 4, cellH - 4);
          ctx.textAlign = "center";
          ctx.fillStyle = "#ffffff";
          ctx.font = "28px serif";
          ctx.fillText(face.emoji || "✦", x + cellW / 2, y + cellH / 2 - 10);
          ctx.fillStyle = face.accentColour;
          ctx.font = 'bold 14px "Bebas Neue", sans-serif';
          ctx.fillText(face.name, x + cellW / 2, y + cellH / 2 + 14);
          ctx.fillStyle = "rgba(255,255,255,0.35)";
          ctx.font = "9px monospace";
          ctx.fillText((face.photoUrls.length || 0) + " PHOTOS", x + cellW / 2, y + cellH / 2 + 26);
        } else {
          // Photo or art placeholder cell
          if (face.photoUrls[photoIdx]) {
            // Will be loaded async
            const img = new Image();
            img.crossOrigin = "anonymous";
            const px = x, py = y, cw = cellW, ch = cellH;
            img.onload = () => {
              ctx.save();
              ctx.beginPath();
              ctx.roundRect(px + 2, py + 2, cw - 4, ch - 4, 5);
              ctx.clip();
              ctx.drawImage(img, px + 2, py + 2, cw - 4, ch - 4);
              ctx.restore();
              texture.needsUpdate = true;
            };
            img.src = face.photoUrls[photoIdx];
            photoIdx++;
          } else {
            // Art placeholder gradient
            const artG = ctx.createLinearGradient(x, y, x + cellW, y + cellH);
            artG.addColorStop(0, "#09081A");
            artG.addColorStop(1, face.accentColour + "33");
            ctx.fillStyle = artG;
            ctx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4);
          }
          // Cell border
          ctx.strokeStyle = face.accentColour + "20";
          ctx.lineWidth = 0.8;
          ctx.strokeRect(x + 2, y + 2, cellW - 4, cellH - 4);
        }
      }
    }

    // Outer border glow
    ctx.strokeStyle = face.accentColour + "44";
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, SZ - 4, SZ - 4);

    const texture = new THREE.CanvasTexture(cv);
    return texture;
  }, []);

  /* ── Rebuild cube face textures ── */
  const rebuildTextures = useCallback((facesData: CubeFace[]) => {
    faceMeshesRef.current.forEach((mesh, i) => {
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (facesData[i]) {
        mat.map = generateFaceTexture(facesData[i], i);
      } else {
        const artCanvas = document.createElement("canvas");
        artCanvas.width = 512;
        artCanvas.height = 512;
        paintArt(artCanvas, i * 137 + 42, PALETTE_MAP[i % PALETTE_MAP.length]);
        mat.map = new THREE.CanvasTexture(artCanvas);
      }
      mat.needsUpdate = true;
    });
  }, [generateFaceTexture]);

  /* ── Drill-in animation ── */
  const drillIn = useCallback((faceIdx: number) => {
    const face = currentFaces[faceIdx];
    if (!face || isDrillingRef.current) return;
    isDrillingRef.current = true;

    const cubeG = cubeGroupRef.current!;
    const edgeMat = edgeMatRef.current!;
    const pl = plRef.current!;

    // Set pl color to face accent
    pl.color.set(face.accentColour);

    let frame = 0;
    let overlay: HTMLDivElement | null = null;
    let centerText: HTMLDivElement | null = null;

    const tick = () => {
      if (frame >= 8) {
        // Frame 8 + 80ms: reset and swap
        setTimeout(() => {
          cubeG.scale.setScalar(1.0);
          edgeMat.opacity = 0.2;
          pl.intensity = 1.0;

          // Generate sub-faces and swap textures
          const subFaces = generateSubFaces(face);
          setBreadcrumb((prev) => [...prev, { name: face.name, faces: currentFaces }]);
          setCurrentFaces(subFaces);
          setSelectedFace(subFaces[0]);
          setDepth((d) => d + 1);
          rebuildTextures(subFaces);

          // Update edge and pl colour to first sub-face
          if (subFaces[0]) {
            edgeMat.color.set(subFaces[0].accentColour);
            pl.color.set(subFaces[0].accentColour);
          }

          // Fade overlay out
          if (overlay) {
            overlay.style.background = "rgba(4,3,12,0)";
            setTimeout(() => {
              overlay?.remove();
              centerText?.remove();
              isDrillingRef.current = false;
            }, 200);
          } else {
            isDrillingRef.current = false;
          }
        }, 80);
        return;
      }

      cubeG.scale.setScalar(SCALE_FRAMES[frame]);
      edgeMat.opacity = 0.2 + frame * 0.07;
      pl.intensity = 1.0 + frame * 0.31;

      // Frame 4: inject overlay
      if (frame === 3) {
        overlay = document.createElement("div");
        overlay.style.cssText = "position:fixed;inset:0;z-index:200;pointer-events:none;background:rgba(4,3,12,0);transition:background 200ms ease;";
        document.body.appendChild(overlay);
        requestAnimationFrame(() => {
          if (overlay) overlay.style.background = "rgba(4,3,12,0.88)";
        });
      }

      // Frame 7: inject centre text
      if (frame === 6) {
        centerText = document.createElement("div");
        centerText.style.cssText = "position:fixed;inset:0;z-index:201;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none;opacity:0;transition:opacity 150ms ease;";
        centerText.innerHTML = `
          <div style="font-family:'Bebas Neue',sans-serif;font-size:36px;letter-spacing:4px;color:#C084FC;text-shadow:0 0 30px rgba(192,132,252,0.5);">${face.name}</div>
          <div style="font-family:'Space Mono',monospace;font-size:10px;letter-spacing:3px;color:rgba(226,216,245,0.45);margin-top:8px;">ENTERING ${face.name.toUpperCase()}</div>
        `;
        document.body.appendChild(centerText);
        requestAnimationFrame(() => {
          if (centerText) centerText.style.opacity = "1";
        });
      }

      frame++;
      setTimeout(tick, 60);
    };

    tick();
  }, [currentFaces, rebuildTextures]);

  /* ── Reverse drill (go back) ── */
  const drillOut = useCallback(() => {
    if (depth === 0 || isDrillingRef.current) return;
    isDrillingRef.current = true;

    const cubeG = cubeGroupRef.current!;
    const edgeMat = edgeMatRef.current!;
    const pl = plRef.current!;

    let frame = 0;
    let overlay: HTMLDivElement | null = null;

    // Create overlay for reverse
    overlay = document.createElement("div");
    overlay.style.cssText = "position:fixed;inset:0;z-index:200;pointer-events:none;background:rgba(4,3,12,0.88);transition:background 200ms ease;";
    document.body.appendChild(overlay);

    // Scale up first
    cubeG.scale.setScalar(2.60);
    edgeMat.opacity = 0.75;
    pl.intensity = 3.5;

    const tick = () => {
      if (frame >= 8) {
        setTimeout(() => {
          cubeG.scale.setScalar(1.0);
          edgeMat.opacity = 0.2;
          pl.intensity = 1.0;

          // Restore parent faces
          const parentEntry = breadcrumb[breadcrumb.length - 1];
          if (parentEntry) {
            setCurrentFaces(parentEntry.faces);
            setSelectedFace(parentEntry.faces[0] || null);
            rebuildTextures(parentEntry.faces);
            setBreadcrumb((prev) => prev.slice(0, -1));
            if (parentEntry.faces[0]) {
              edgeMat.color.set(parentEntry.faces[0].accentColour);
              pl.color.set(parentEntry.faces[0].accentColour);
            }
          }
          setDepth((d) => Math.max(0, d - 1));

          // Fade overlay out
          if (overlay) {
            overlay.style.background = "rgba(4,3,12,0)";
            setTimeout(() => {
              overlay?.remove();
              isDrillingRef.current = false;
            }, 200);
          } else {
            isDrillingRef.current = false;
          }
        }, 80);
        return;
      }

      cubeG.scale.setScalar(REVERSE_FRAMES[frame]);
      edgeMat.opacity = 0.75 - frame * 0.07;
      pl.intensity = 3.5 - frame * 0.31;

      frame++;
      setTimeout(tick, 60);
    };

    tick();
  }, [depth, breadcrumb, rebuildTextures]);

  /* ── ESC key handler — lightbox first, then drill out ── */
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (lightboxIdx >= 0) { setLightboxIdx(-1); return; }
        if (depth > 0) drillOut();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [depth, drillOut, lightboxIdx]);

  /* ── Cluster mode switch ── */
  const switchCluster = useCallback((key: string) => {
    if (key === activeCluster || depth > 0) return;
    setActiveCluster(key);
    setCubeOpacity(0);

    setTimeout(() => {
      // Regenerate faces with different seed per cluster
      const clusterIdx = CLUSTER_MODES.findIndex((m) => m.key === key);
      const newFaces = currentFaces.map((f, i) => ({
        ...f,
        id: crypto.randomUUID(),
        accentColour: CLUSTER_MODES[clusterIdx]?.accent || f.accentColour,
      }));
      setCurrentFaces(newFaces);
      rebuildTextures(newFaces);
      setSelectedFace(newFaces[0] || null);

      // Update edge and pl colour
      const edgeMat = edgeMatRef.current;
      const pl = plRef.current;
      if (edgeMat && newFaces[0]) edgeMat.color.set(newFaces[0].accentColour);
      if (pl && newFaces[0]) pl.color.set(newFaces[0].accentColour);

      setCubeOpacity(1);
    }, 200);
  }, [activeCluster, depth, currentFaces, rebuildTextures]);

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
    plRef.current = pl;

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
    const SZ = 1.72, HL = SZ / 2;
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
      if (faces[i]) {
        mat.map = generateFaceTexture(faces[i], i);
      } else {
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
    edgeMatRef.current = edgeMat;
    cubeG.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(SZ, SZ, SZ)), edgeMat));

    // Corner dots
    const dotGeo = new THREE.SphereGeometry(0.034, 6, 6);
    ([[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]] as [number,number,number][]).forEach((p) => {
      const d = new THREE.Mesh(dotGeo, new THREE.MeshBasicMaterial({ color: 0xc084fc }));
      d.position.set(p[0] * HL, p[1] * HL, p[2] * HL);
      cubeG.add(d);
    });
    cubeG.rotation.set(0.25, 0.4, 0);
    scene.add(cubeG);

    // Drag
    let isDragging = false, prevX = 0, prevY = 0, velX = 0, velY = 0;
    const onMouseDown = (e: MouseEvent) => { isDragging = true; prevX = e.clientX; prevY = e.clientY; velX = velY = 0; };
    const onMouseUp = () => { isDragging = false; };
    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      velX = (e.clientY - prevY) * 0.007; velY = (e.clientX - prevX) * 0.007;
      cubeG.rotation.x += velX; cubeG.rotation.y += velY;
      prevX = e.clientX; prevY = e.clientY;
    };
    const onTouchStart = (e: TouchEvent) => { isDragging = true; prevX = e.touches[0].clientX; prevY = e.touches[0].clientY; velX = velY = 0; };
    const onTouchEnd = () => { isDragging = false; };
    const onTouchMove = (e: TouchEvent) => {
      if (!isDragging) return;
      velX = (e.touches[0].clientY - prevY) * 0.007; velY = (e.touches[0].clientX - prevX) * 0.007;
      cubeG.rotation.x += velX; cubeG.rotation.y += velY;
      prevX = e.touches[0].clientX; prevY = e.touches[0].clientY;
    };

    canvas.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
    window.addEventListener("mousemove", onMouseMove);
    canvas.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("touchmove", onTouchMove, { passive: true });

    // Raycaster helper
    const raycast = (e: MouseEvent): number => {
      const mouse = new THREE.Vector2((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
      const ray = new THREE.Raycaster();
      ray.setFromCamera(mouse, camera);
      const hits = ray.intersectObjects(faceMeshes);
      if (hits.length) return faceMeshes.indexOf(hits[0].object as any);
      return -1;
    };

    // Click to select
    const onClick = (e: MouseEvent) => {
      const idx = raycast(e);
      if (idx >= 0) {
        // Use a function to get latest currentFaces from closure
        setSelectedFace((prev) => {
          // We'll use currentFaces via the setter pattern
          return null; // will be set properly below
        });
        // We need to dispatch a custom event since we can't access React state here
        window.dispatchEvent(new CustomEvent("mc-face-select", { detail: { index: idx } }));
      }
    };
    canvas.addEventListener("click", onClick);

    // Double-click to drill in
    const onDblClick = (e: MouseEvent) => {
      const idx = raycast(e);
      if (idx >= 0) {
        window.dispatchEvent(new CustomEvent("mc-face-drillin", { detail: { index: idx } }));
      }
    };
    canvas.addEventListener("dblclick", onDblClick);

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
        velX *= 0.93; velY *= 0.93;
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
      canvas.removeEventListener("dblclick", onDblClick);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
    };
  }, [faces, generateFaceTexture]);

  /* ── Bridge custom events to React state ── */
  useEffect(() => {
    const onSelect = (e: Event) => {
      const idx = (e as CustomEvent).detail.index;
      if (currentFaces[idx]) setSelectedFace(currentFaces[idx]);
    };
    const onDrill = (e: Event) => {
      const idx = (e as CustomEvent).detail.index;
      drillIn(idx);
    };
    window.addEventListener("mc-face-select", onSelect);
    window.addEventListener("mc-face-drillin", onDrill);
    return () => {
      window.removeEventListener("mc-face-select", onSelect);
      window.removeEventListener("mc-face-drillin", onDrill);
    };
  }, [currentFaces, drillIn]);

  /* ── Realtime subscription ── */
  useEffect(() => {
    const channel = supabase
      .channel("photos-realtime")
      .on(
        "postgres_changes" as any,
        { event: "INSERT", schema: "public", table: "photos" },
        async (payload: any) => {
          if (!payload.new?.storage_path || !payload.new?.face_id) return;
          const { data } = await supabase.storage.from("event-photos").createSignedUrl(payload.new.storage_path, 3600);
          if (data?.signedUrl) {
            const faceIdx = currentFaces.findIndex((f) => f.id === payload.new.face_id);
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

    return () => { supabase.removeChannel(channel); };
  }, [currentFaces]);

  const activeFace = selectedFace || (currentFaces.length > 0 ? currentFaces[0] : null);
  const maxPhotos = Math.max(...currentFaces.map((f) => f.photoUrls.length), 1);

  /* ── Generate story ── */
  const generateStory = useCallback(async () => {
    if (!activeFace) return;
    setStoryOpen(true);
    setStoryLoading(true);
    setStoryText("");
    setStoryFaceName(activeFace.name);
    try {
      const { data, error } = await supabase.functions.invoke("generate-story", {
        body: { faceName: activeFace.name, faceDescription: activeFace.emoji + " " + (activeFace as any).sub || activeFace.name },
      });
      if (error) throw error;
      if (data?.error) {
        toast.error(data.error);
        setStoryLoading(false);
        return;
      }
      setStoryText(data.story || "");
    } catch (e: any) {
      console.error("Story generation failed:", e);
      toast.error("Failed to generate story. Please try again.");
    }
    setStoryLoading(false);
  }, [activeFace]);

  /* ── Build breadcrumb segments ── */
  const breadcrumbSegments: { label: string; onClick?: () => void }[] = [
    {
      label: "MY CUBE",
      onClick: depth > 0 ? () => {
        // Navigate to root
        while (breadcrumb.length > 0) drillOut();
      } : undefined,
    },
  ];
  breadcrumb.forEach((entry, i) => {
    breadcrumbSegments.push({
      label: entry.name.toUpperCase(),
      onClick: i < breadcrumb.length - 1 ? () => drillOut() : undefined,
    });
  });
  if (activeFace && depth > 0) {
    breadcrumbSegments.push({ label: activeFace.name.toUpperCase() });
  }

  /* ── HUD hints based on depth ── */
  const hudHints = depth === 0
    ? ["DRAG rotate", "CLICK select", "DBL drill in"]
    : ["DRAG rotate", "CLICK select", `ESC back to ${breadcrumb[breadcrumb.length - 1]?.name || "root"}`];

  return (
    <div style={{ background: "var(--mc-bg)", minHeight: "100vh" }}>
      {/* Three.js canvas */}
      <canvas
        ref={canvasRef}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 1,
          display: "block",
          opacity: cubeOpacity,
          transition: "opacity 200ms ease",
        }}
      />

      {/* ── TOPBAR ── */}
      <header
        className="mc-panel fixed top-0 left-0 right-0 flex items-center justify-between px-5"
        style={{ height: 50, zIndex: 100, borderBottom: "1px solid var(--mc-border)" }}
      >
        <span className="font-logo" style={{ fontSize: 15 }}>MemoryCube</span>

        {/* Breadcrumb */}
        <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, letterSpacing: 2, color: "rgba(226,216,245,0.45)" }}>
          {breadcrumbSegments.map((seg, i) => {
            const isLast = i === breadcrumbSegments.length - 1;
            return (
              <React.Fragment key={i}>
                {i > 0 && <span style={{ color: "var(--mc-muted)", margin: "0 6px" }}>›</span>}
                <span
                  onClick={seg.onClick}
                  style={{
                    color: isLast && depth > 0 ? "var(--mc-accent)" : "var(--mc-muted)",
                    cursor: seg.onClick ? "pointer" : "default",
                    textDecoration: seg.onClick ? "none" : "none",
                  }}
                  onMouseEnter={(e) => { if (seg.onClick) e.currentTarget.style.color = "var(--mc-accent)"; }}
                  onMouseLeave={(e) => { if (seg.onClick) e.currentTarget.style.color = "var(--mc-muted)"; }}
                >
                  {seg.label}
                </span>
              </React.Fragment>
            );
          })}
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-3">
          {depth > 0 && (
            <button
              onClick={drillOut}
              className="mc-btn-primary"
              style={{ padding: "4px 12px", fontSize: 9 }}
            >
              ← BACK
            </button>
          )}
          <PermissionBadge role={userRole} />
          <button
            onClick={() => setShareOpen(true)}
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
          <button
            onClick={() => setShareOpen(true)}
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

      {/* ── CLUSTER MODE BAR (depth 0 only) ── */}
      {depth === 0 && (
        <div
          className="fixed left-0 right-0 flex items-center justify-center gap-2 px-4"
          style={{
            top: 50,
            height: 34,
            zIndex: 99,
            background: "rgba(4,3,12,0.8)",
            borderBottom: "1px solid var(--mc-border)",
          }}
        >
          {CLUSTER_MODES.map((mode) => {
            const isActive = activeCluster === mode.key;
            return (
              <button
                key={mode.key}
                onClick={() => switchCluster(mode.key)}
                style={{
                  padding: "4px 12px",
                  borderRadius: 12,
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 9,
                  letterSpacing: 1,
                  border: `1px solid ${isActive ? mode.accent + "66" : "var(--mc-border)"}`,
                  background: isActive ? mode.accent + "1F" : "transparent",
                  color: isActive ? mode.accent : "var(--mc-muted)",
                  cursor: "pointer",
                  transition: "all 150ms ease",
                }}
              >
                {mode.emoji} {mode.label}
              </button>
            );
          })}
        </div>
      )}

      {/* ── LEFT PANEL ── */}
      <aside
        className="mc-panel fixed left-0 overflow-y-auto"
        style={{
          top: depth === 0 ? 84 : 50,
          bottom: 0,
          width: 240,
          zIndex: 50,
          borderRight: "1px solid var(--mc-border)",
          padding: "16px 0",
          transition: "top 200ms ease",
        }}
      >
        <p className="label-text px-4 mb-3" style={{ fontSize: 9, letterSpacing: 3, color: "rgba(226,216,245,0.45)" }}>
          {depth === 0 ? `YOUR CUBE · ${currentFaces.length} FACES` : `DEPTH ${depth} · ${currentFaces.length} SUB-FACES`}
        </p>

        {currentFaces.map((face) => {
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
              <div
                style={{
                  width: 36, height: 36, borderRadius: 6,
                  background: "var(--mc-surface2)",
                  border: "1px solid var(--mc-border)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 16, flexShrink: 0,
                }}
              >
                {face.emoji}
              </div>
              <div className="flex-1" style={{ minWidth: 0 }}>
                <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, fontWeight: 700, color: "var(--mc-text)", marginBottom: 2 }}>
                  {face.name}
                </div>
                <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "rgba(226,216,245,0.4)", marginBottom: 4 }}>
                  {face.photoUrls.length} photos
                </div>
                <div style={{ height: 2, borderRadius: 1, background: "rgba(255,255,255,0.04)", overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${barWidth}%`, background: face.accentColour, borderRadius: 1, transition: "width 0.3s ease" }} />
                </div>
              </div>
            </button>
          );
        })}

        {currentFaces.length === 0 && (
          <p className="px-4 mt-4" style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: "rgba(226,216,245,0.5)" }}>
            No faces yet. Upload photos at /build to create your cube.
          </p>
        )}
      </aside>

      {/* ── RIGHT PANEL ── */}
      <aside
        className="mc-panel fixed right-0 overflow-y-auto"
        style={{
          top: depth === 0 ? 84 : 50,
          bottom: 0,
          width: 240,
          zIndex: 50,
          borderLeft: "1px solid var(--mc-border)",
          padding: 16,
          transition: "top 200ms ease",
        }}
      >
        {activeFace ? (
          <>
            <p className="label-text mb-1" style={{ fontSize: 9, letterSpacing: 3, color: "rgba(226,216,245,0.45)" }}>ACTIVE FACE</p>
            <h2 className="font-heading" style={{ fontSize: 28, letterSpacing: 2, color: activeFace.accentColour, marginBottom: 4 }}>
              {activeFace.emoji} {activeFace.name}
            </h2>

            <div className="grid grid-cols-3 gap-1.5 mt-4">
              {Array.from({ length: 9 }).map((_, i) => {
                const url = activeFace.photoUrls[i];
                const isContrib = i % 3 === 0;
                const tint = url
                  ? isContrib
                    ? "rgba(61,255,192,0.10)"
                    : "rgba(192,132,252,0.10)"
                  : undefined;
                return (
                  <div
                    key={i}
                    onClick={() => {
                      if (!url) return;
                      const lbPhotos: LightboxPhoto[] = activeFace.photoUrls.map((u, j) => ({
                        url: u,
                        contributorName: j % 3 === 0 ? "Contributor" : "Owner",
                        isOwner: j % 3 !== 0,
                        takenAt: new Date().toISOString(),
                        faceName: activeFace.name,
                      }));
                      setLightboxPhotos(lbPhotos);
                      setLightboxIdx(i);
                    }}
                    style={{
                      aspectRatio: "1",
                      borderRadius: 6,
                      background: url ? `url(${url}) center/cover` : "var(--mc-surface2)",
                      border: "1px solid var(--mc-border)",
                      cursor: url ? "pointer" : "default",
                      position: "relative",
                      overflow: "hidden",
                    }}
                  >
                    {url && tint && (
                      <div style={{ position: "absolute", inset: 0, background: tint, pointerEvents: "none" }} />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Story button */}
            <div style={{ borderTop: "1px solid var(--mc-border)", margin: "16px 0" }} />
            <button
              onClick={generateStory}
              onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(192,132,252,0.06)"; e.currentTarget.style.borderColor = "rgba(192,132,252,0.5)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = "rgba(192,132,252,0.25)"; }}
              style={{
                width: "100%",
                background: "transparent",
                border: "1px solid rgba(192,132,252,0.25)",
                color: "#C084FC",
                fontFamily: "'Space Mono', monospace",
                fontSize: 9,
                letterSpacing: 1.5,
                borderRadius: 8,
                padding: 10,
                cursor: "pointer",
                transition: "all 150ms ease",
              }}
            >
              ✦ TELL THE STORY OF THIS MEMORY
            </button>

            <button className="mc-btn-primary w-full mt-4" style={{ padding: "12px 20px" }}>
              ENTER THIS MEMORY →
            </button>

            <p className="mt-3" style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: "rgba(226,216,245,0.5)" }}>
              {activeFace.photoUrls.length} photos in this face
            </p>

            {/* Owner moderation link */}
            {userRole === "owner" && contributors.length > 0 && (
              <button
                onClick={() => setContributorsPanelOpen(true)}
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 9,
                  color: "var(--mc-green)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  marginTop: 8,
                  padding: 0,
                }}
              >
                {contributors.length} contributors →
              </button>
            )}
          </>
        ) : (
          <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: "rgba(226,216,245,0.5)" }}>
            Select a face to see details.
          </p>
        )}
      </aside>

      {/* ── STORY PANEL ── */}
      <div
        style={{
          position: "fixed",
          top: depth === 0 ? 84 : 50,
          bottom: 0,
          right: storyOpen ? 0 : -320,
          width: 320,
          zIndex: 60,
          background: "#09081A",
          borderLeft: "1px solid rgba(192,132,252,0.2)",
          padding: 20,
          transition: "right 300ms ease",
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
          <div>
            <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, letterSpacing: 3, color: "#C084FC", marginBottom: 8 }}>
              ✦ MEMORY STORY
            </p>
            <p style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, color: activeFace?.accentColour || "#C084FC" }}>
              {storyFaceName}
            </p>
          </div>
          <button
            onClick={() => setStoryOpen(false)}
            onMouseEnter={(e) => { e.currentTarget.style.color = "#E2D8F5"; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = "#4A3D6A"; }}
            style={{ background: "none", border: "none", color: "#4A3D6A", fontSize: 18, cursor: "pointer", padding: 4, lineHeight: 1, transition: "color 150ms ease" }}
          >
            ✕
          </button>
        </div>

        {/* Loading state */}
        {storyLoading && (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
            <div style={{ display: "flex", gap: 6 }}>
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: activeFace?.accentColour || "#C084FC",
                    animation: `storyDotPulse 1.2s ease-in-out ${i * 0.2}s infinite`,
                  }}
                />
              ))}
            </div>
            <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: "rgba(226,216,245,0.4)" }}>
              Weaving your story...
            </p>
          </div>
        )}

        {/* Story text */}
        {!storyLoading && storyText && (
          <div style={{ flex: 1 }}>
            {storyText.split("\n\n").map((para, i) => (
              <p
                key={i}
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontStyle: "italic",
                  fontSize: 13,
                  color: "rgba(226,216,245,0.8)",
                  lineHeight: 2.2,
                  marginBottom: 16,
                }}
              >
                {para}
              </p>
            ))}

            {/* Actions */}
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 20, borderTop: "1px solid var(--mc-border)", paddingTop: 16 }}>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(storyText);
                  toast.success("Story copied to clipboard");
                }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(192,132,252,0.5)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(192,132,252,0.25)"; }}
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 9,
                  letterSpacing: 1.5,
                  color: "#C084FC",
                  background: "transparent",
                  border: "1px solid rgba(192,132,252,0.25)",
                  borderRadius: 8,
                  padding: "6px 12px",
                  cursor: "pointer",
                  transition: "border-color 150ms ease",
                }}
              >
                SHARE THIS STORY
              </button>
              <button
                onClick={generateStory}
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 9,
                  color: "rgba(226,216,245,0.35)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: 0,
                }}
              >
                ✦ REGENERATE
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Contributor Banner (non-owners) ── */}
      {userRole !== "owner" && contributors.length > 0 && (
        <ContributorBanner ownerName="Event Owner" contributors={contributors} />
      )}

      {/* ── HUD HINTS ── */}
      <div
        className="fixed flex gap-2"
        style={{ bottom: 20, left: "50%", transform: "translateX(-50%)", zIndex: 50 }}
      >
        {hudHints.map((hint) => (
          <div
            key={hint}
            style={{
              background: "rgba(4,3,12,0.8)",
              border: "1px solid var(--mc-border)",
              fontFamily: "'Space Mono', monospace",
              fontSize: 11,
              color: "rgba(226,216,245,0.7)",
              borderRadius: 10,
              padding: "6px 14px",
              letterSpacing: 1,
            }}
          >
            {hint}
          </div>
        ))}
      </div>

      {/* ── LIGHTBOX ── */}
      {lightboxIdx >= 0 && lightboxPhotos.length > 0 && (
        <Lightbox
          photos={lightboxPhotos}
          index={lightboxIdx}
          onClose={() => setLightboxIdx(-1)}
          onNavigate={setLightboxIdx}
        />
      )}

      {/* ── CONTRIBUTORS PANEL (owner moderation) ── */}
      {contributorsPanelOpen && (
        <ContributorsPanel
          eventId=""
          contributors={contributors}
          onRemoved={() => {
            // Refresh contributors — in real app refetch from DB
            setContributors((prev) => prev);
            setContributorsPanelOpen(false);
          }}
          onClose={() => setContributorsPanelOpen(false)}
        />
      )}

      {/* ── SHARE MODAL ── */}
      {shareOpen && (
        <ShareModal
          eventId=""
          eventName={activeFace?.name || "My Cube"}
          shareToken="demo-token"
          contributeEnabled={true}
          contributors={[
            { name: "Alice Chen", photoCount: 12 },
            { name: "Bob Kim", photoCount: 8 },
          ]}
          onClose={() => setShareOpen(false)}
        />
      )}
    </div>
  );
};

export default CubePage;
