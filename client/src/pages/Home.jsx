import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import Button from '../components/Button.jsx';
import { useGame } from '../context/GameContext.jsx';

export default function Home() {
  const navigate = useNavigate();
  const { createRoom, connected, room, session } = useGame();
  const [name, setName] = useState('');
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (pending && room?.code && session.playerId === room.hostId) {
      navigate(`/lobby/${room.code}`);
    }
  }, [pending, room, session.playerId, navigate]);

  const handleCreate = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setPending(true);
    createRoom(name.trim());
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 py-12">
      <div className="text-center mb-12 float-title">
        <h1 className="font-display text-6xl md:text-8xl font-extrabold text-glow-pink text-neon-pink mb-4">
          TypeBeat
        </h1>
        <p className="text-xl md:text-2xl text-white/60 italic">
          Type in sync. Feel the rhythm.
        </p>
        <p className="text-neon-cyan/70 mt-2 text-sm">
          A typing rhythm game for two ♥
        </p>
      </div>

      <div className="glass rounded-2xl p-8 w-full max-w-md">
        <form onSubmit={handleCreate} className="flex flex-col gap-4">
          <label className="text-sm text-white/50 uppercase tracking-wider">
            Your name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
            maxLength={16}
            className="glass rounded-xl px-4 py-3 text-lg outline-none focus:ring-2 focus:ring-neon-pink/50 bg-transparent"
          />
          <Button type="submit" disabled={!name.trim() || !connected || pending} className="w-full">
            {pending ? 'Creating…' : 'Create Room'}
          </Button>
        </form>

        <div className="mt-6 pt-6 border-t border-white/10 text-center">
          <Button variant="secondary" className="w-full" onClick={() => navigate('/join')}>
            Join Room
          </Button>
        </div>
      </div>

      {!connected && (
        <p className="mt-6 text-neon-miss text-sm animate-pulse">Connecting to server…</p>
      )}
    </div>
  );
}
