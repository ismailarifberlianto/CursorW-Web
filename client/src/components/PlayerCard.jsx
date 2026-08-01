const COLORS = ['#ff2d95', '#00f0ff', '#39ff14', '#ff3864'];

export default function PlayerCard({ player, isHost, isLocal }) {
  const colorIndex = player.name.charCodeAt(0) % COLORS.length;
  const color = COLORS[colorIndex];

  return (
    <div
      className={`glass rounded-2xl p-5 flex items-center gap-4 ${isLocal ? 'ring-2 ring-neon-pink/50' : ''}`}
    >
      <div
        className="w-14 h-14 rounded-full flex items-center justify-center font-display text-xl font-bold shrink-0"
        style={{
          background: `${color}22`,
          border: `2px solid ${color}`,
          boxShadow: `0 0 16px ${color}66`,
        }}
      >
        {player.name[0].toUpperCase()}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-lg truncate">
          {player.name}
          {isLocal && <span className="text-neon-pink text-sm ml-2">(You)</span>}
        </p>
        <div className="flex gap-2 mt-1">
          {isHost && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-neon-pink/20 text-neon-pink">
              Host
            </span>
          )}
          <span
            className={`text-xs px-2 py-0.5 rounded-full ${
              player.ready
                ? 'bg-neon-green/20 text-neon-green'
                : 'bg-white/10 text-white/50'
            }`}
          >
            {player.ready ? 'Ready' : 'Not ready'}
          </span>
        </div>
      </div>
      {player.score > 0 && (
        <div className="text-right">
          <p className="font-display text-2xl text-neon-cyan">{player.score}</p>
          <p className="text-xs text-white/40">score</p>
        </div>
      )}
    </div>
  );
}
