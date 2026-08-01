export default function ScoreBoard({ players, localPlayerId }) {
  return (
    <div className="flex justify-between gap-4 px-4">
      {players.map((player, i) => {
        const isLocal = player.id === localPlayerId;
        return (
          <div
            key={player.id}
            className={`glass rounded-xl px-6 py-3 flex-1 text-center transition-all duration-300 ${
              isLocal ? 'border border-neon-pink/40' : ''
            }`}
          >
            <p className="text-sm text-white/50 truncate">{player.name}</p>
            <p
              className={`font-display text-3xl font-bold ${
                i === 0 ? 'text-neon-pink' : 'text-neon-cyan'
              }`}
            >
              {player.score}
            </p>
            {player.combo > 0 && (
              <p className="text-neon-green text-xs mt-1">Combo x{player.combo}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}
