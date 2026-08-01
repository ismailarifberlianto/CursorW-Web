import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import Button from '../components/Button.jsx';
import BackHome from '../components/BackHome.jsx';
import { useGame } from '../context/GameContext.jsx';

function Confetti() {
  const [pieces] = useState(() => {
    const colors = ['#ff2d95', '#00f0ff', '#39ff14', '#ff3864', '#ffd700'];
    return Array.from({ length: 40 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      delay: `${Math.random() * 2}s`,
      duration: `${2 + Math.random() * 2}s`,
      color: colors[i % colors.length],
    }));
  });

  return (
    <>
      {pieces.map((p) => (
        <div
          key={p.id}
          className="confetti-piece"
          style={{
            left: p.left,
            animationDelay: p.delay,
            animationDuration: p.duration,
            background: p.color,
          }}
        />
      ))}
    </>
  );
}

export default function Results() {
  const { code } = useParams();
  const navigate = useNavigate();
  const { room, session, gameResult, rematch, leaveRoom } = useGame();

  useEffect(() => {
    if (room?.status === 'playing') {
      navigate(`/game/${code}`);
    }
    if (room?.status === 'waiting' && !gameResult) {
      navigate(`/lobby/${code}`);
    }
  }, [room?.status, gameResult, code, navigate]);

  if (!room || !gameResult) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-white/50">Loading results…</p>
      </div>
    );
  }

  const winner = room.players.find((p) => p.id === gameResult.winnerId);
  const isWinner = gameResult.winnerId === session.playerId;
  const sorted = [...room.players].sort(
    (a, b) => (gameResult.scores[b.id] ?? 0) - (gameResult.scores[a.id] ?? 0),
  );

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 py-12 relative">
      <BackHome onLeave={leaveRoom} />
      {isWinner && <Confetti />}

      <h1 className="font-display text-5xl md:text-6xl font-extrabold mb-2 text-glow-pink text-neon-pink">
        {isWinner ? 'You Win!' : 'Game Over'}
      </h1>
      {winner && !isWinner && (
        <p className="text-neon-cyan text-xl mb-8">
          {winner.name} wins! ♥
        </p>
      )}
      {sorted[0].score === sorted[1]?.score && (
        <p className="text-neon-cyan text-xl mb-8">It&apos;s a tie!</p>
      )}

      <div className="flex gap-6 w-full max-w-lg mb-10">
        {sorted.map((player, i) => {
          const stats = gameResult.stats[player.id] ?? {};
          return (
            <div
              key={player.id}
              className={`glass rounded-2xl p-6 flex-1 text-center ${
                player.id === gameResult.winnerId ? 'ring-2 ring-neon-green/50' : ''
              }`}
            >
              <p className="text-white/50 text-sm">{player.name}</p>
              <p className={`font-display text-5xl font-bold ${i === 0 ? 'text-neon-pink' : 'text-neon-cyan'}`}>
                {gameResult.scores[player.id] ?? 0}
              </p>
              <div className="mt-4 text-xs text-white/40 space-y-1">
                <p>Perfect: {stats.perfect ?? 0}</p>
                <p>Good: {stats.good ?? 0}</p>
                <p>Miss: {stats.miss ?? 0}</p>
                <p>WPM: {stats.wpm ?? 0}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex gap-4 flex-wrap justify-center">
        <Button onClick={() => { rematch(); navigate(`/lobby/${code}`); }}>
          Rematch
        </Button>
        <Button
          variant="secondary"
          onClick={() => { leaveRoom(); navigate('/'); }}
        >
          Leave
        </Button>
      </div>
    </div>
  );
}
