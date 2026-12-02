What is it?


MemoryCube transforms how we preserve memories. Instead of flat photo albums or endless camera roll scrolling, you build an interactive 3D cube where each face captures a different dimension of a moment:

🏘️ Neighbourhood — where you were
🎭 Mood — how it felt
🍜 Food — what you ate
🌅 Time of Day — the light, the hour
👥 People — who was there
✨ Moments — the in-between details

Upload your photos, assign them to faces, and your memory becomes something you can rotate, share, and revisit as a living 3D object.
Why?
Photo libraries are overwhelming. We take thousands of photos but rarely revisit them because scrolling through a linear feed doesn't capture how memory actually works — multidimensional, spatial, layered.
MemoryCube gives memories the structure they deserve. Each cube is a self-contained world representing a trip, an event, or a meaningful moment.
Features


🔐 Google authentication via Supabase
📸 Photo upload to each of the 6 cube faces
🎲 Interactive 3D viewer built with Three.js — rotate, zoom, explore
✍️ AI-generated memory stories using Google Gemini
🔗 Public share links — anyone can view your cube, no account needed
📱 Mobile friendly

Tech Stack

Frontend: React + TypeScript
3D Rendering: Three.js
Backend: Supabase (auth, database, storage)
Deployment: Vercel
AI: Google Gemini 3 Flash via Lovable AI gateway (for memory story generation)
Development: Lovable (AI-assisted rapid prototyping)

How it works

Sign in with Google (Supabase auth)
Build a cube — upload 6 photos, one per face
Enter the memory — 3D viewer renders your cube with smooth rotation controls
Generate a story — AI analyzes your photos and writes a narrative about the memory
Share — Get a public link anyone can view without signing in

Current Status
v0.1 — Shipped February 2026 for competition deadline. Core experience is functional, but this is far from the full vision.
What works:

✅ Full auth flow (Google sign-in via Supabase)
✅ Photo upload to cloud storage
✅ 3D cube rendering with user photos
✅ Public sharing (no login required to view)
✅ AI-generated memory narratives
✅ Mobile responsive

The bigger vision:

Collaborative cubes where multiple people contribute their perspective of the same memory
Spatial memory timelines (connect cubes chronologically)
Evolving cubes that grow as new moments are added
Memory collections (group related cubes together)
Export as 3D objects for AR/VR platforms


Built by Bunmi Sijuwade — Product thinker, builder, and someone who believes our memories deserve better than a camera roll.


Memories aren't flat. They shouldn't be stored that way.
