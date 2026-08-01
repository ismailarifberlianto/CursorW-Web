import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import Button from '../components/Button.jsx';
import BackHome from '../components/BackHome.jsx';
import RoomCode from '../components/RoomCode.jsx';
import PlayerCard from '../components/PlayerCard.jsx';
import { useGame } from '../context/GameContext.jsx';

const DIFFICULTIES = [
  { id: 'easy', label: 'Easy', desc: '3–5 words · slow' },
  { id: 'medium', label: 'Medium', desc: '5–7 words · medium' },
  { id: 'hard', label: 'Hard', desc: '8–10 words · fast' },
];

export default function Lobby() {
  const { code } = useParams();
  const navigate = useNavigate();
  const { room, session, isHost, localPlayer, setDifficulty, setReady, startGame, leaveRoom } = useGame();

  useEffect(() => {
    if (room?.status === 'countdown' || room?.status === 'playing') {
      navigate(`/game/${code}`);
    }
    if (room?.status === 'finished') {
      navigate(`/results/${code}`);
    }
  }, [room?.status, code, navigate]);

  useEffect(() => {
    if (!room && session.roomCode !== code) {
      const t = setTimeout(() => navigate('/'), 2000);
      return () => clearTimeout(t);
    }
  }, [room, session.roomCode, code, navigate]);

  if (!room) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-white/50">Loading room…</p>
      </div>
    );
  }

  const allReady = room.players.length === 2 && room.players.every((p) => p.ready);
  const localReady = localPlayer?.ready ?? false;

  return (
    <div className="min-h-screen flex flex-col items-center px-6 py-12 max-w-2xl mx-auto">
      <BackHome onLeave={leaveRoom} />
      <RoomCode code={room.code} />

      <div className="w-full mt-10 flex flex-col gap-4">
        {room.players.map((player) => (
          <PlayerCard
            key={player.id}
            player={player}
            isHost={player.id === room.hostId}
            isLocal={player.id === session.playerId}
          />
        ))}

        {room.players.length < 2 && (
          <div className="glass rounded-2xl p-6 text-center text-white/40 animate-pulse">
            Waiting for your partner to join…
          </div>
        )}
      </div>

      {isHost && (
        <div className="w-full mt-10">
          <p className="text-sm text-white/50 uppercase tracking-wider mb-3 text-center">
            Difficulty
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            {DIFFICULTIES.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDifficulty(d.id)}
                className={`px-5 py-3 rounded-xl font-display text-sm transition-all cursor-pointer ${
                  room.difficulty === d.id
                    ? 'bg-neon-pink text-white shadow-[0_0_20px_rgba(255,45,149,0.5)]'
                    : 'glass text-white/60 hover:text-white'
                }`}
              >
                <span className="block font-bold">{d.label}</span>
                <span className="block text-xs opacity-70 mt-0.5">{d.desc}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {!isHost && (
        <p className="mt-10 text-white/40 text-sm capitalize">
          Difficulty: <span className="text-neon-cyan">{room.difficulty}</span>
        </p>
      )}

      <div className="mt-10 flex flex-col gap-4 w-full max-w-sm">
        <Button
          variant={localReady ? 'ghost' : 'secondary'}
          className="w-full"
          onClick={() => setReady(!localReady)}
        >
          {localReady ? 'Cancel Ready' : 'Ready!'}
        </Button>

        {isHost && (
          <Button
            className={`w-full ${allReady ? 'pulse-ready' : ''}`}
            disabled={!allReady}
            onClick={startGame}
          >
            Start Game
          </Button>
        )}
      </div>
    </div>
  );
}
