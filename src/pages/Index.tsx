import { Link } from "react-router-dom";

const Index = () => {
  return (
    <div className="relative z-10 flex min-h-screen flex-col items-center justify-center gap-12">
      <div className="text-center">
        <h1 className="font-logo text-6xl">MemoryCube</h1>
        <p className="label-text mt-4">3D PHOTO MEMORIES</p>
      </div>
      <nav className="flex gap-6">
        <Link to="/build" className="mc-btn-primary">Build</Link>
        <Link to="/cube" className="mc-btn-primary">My Cube</Link>
      </nav>
    </div>
  );
};

export default Index;
