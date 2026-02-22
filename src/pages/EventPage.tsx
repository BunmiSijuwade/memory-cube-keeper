import { useParams } from "react-router-dom";

const EventPage = () => {
  const { token } = useParams<{ token: string }>();

  return (
    <div className="relative z-10 flex min-h-screen items-center justify-center">
      <div className="text-center">
        <p className="label-text mb-4">SHARED CUBE</p>
        <h1 className="font-heading text-5xl" style={{ color: 'var(--mc-text)' }}>
          Event View
        </h1>
        <p className="mt-4" style={{ fontFamily: "'Space Mono', monospace", fontSize: '9px', color: 'var(--mc-muted)' }}>
          TOKEN: {token}
        </p>
      </div>
    </div>
  );
};

export default EventPage;
