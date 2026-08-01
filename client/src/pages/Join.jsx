import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import Button from '../components/Button.jsx';
import BackHome from '../components/BackHome.jsx';
import { useGame } from '../context/GameContext.jsx';

export default function Join() {
  const navigate = useNavigate();
  const { joinRoom, connected, room } = useGame();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (pending && room?.code === code.trim().toUpperCase()) {
      navigate(`/lobby/${room.code}`);
    }
  }, [pending, room, code, navigate]);

  const handleJoin = (e) => {
    e.preventDefault();
    if (!name.trim() || !code.trim()) return;
    setPending(true);
    joinRoom(code.trim(), name.trim());
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 py-12">
      <BackHome />
      <h1 className="font-display text-4xl font-bold text-neon-cyan text-glow-cyan mb-8">
        Join Room
      </h1>

      <div className="glass rounded-2xl p-8 w-full max-w-md">
        <form onSubmit={handleJoin} className="flex flex-col gap-4">
          <div>
            <label className="text-sm text-white/50 uppercase tracking-wider">Room code</label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="LOVE"
              maxLength={4}
              className="glass rounded-xl px-4 py-3 text-2xl font-display tracking-[0.4em] text-center w-full mt-1 outline-none focus:ring-2 focus:ring-neon-cyan/50 bg-transparent uppercase"
            />
          </div>
          <div>
            <label className="text-sm text-white/50 uppercase tracking-wider">Your name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              maxLength={16}
              className="glass rounded-xl px-4 py-3 text-lg w-full mt-1 outline-none focus:ring-2 focus:ring-neon-cyan/50 bg-transparent"
            />
          </div>
          <Button type="submit" disabled={!name.trim() || code.length < 4 || !connected || pending} className="w-full">
            {pending ? 'Joining…' : 'Join'}
          </Button>
        </form>
      </div>
    </div>
  );
}
