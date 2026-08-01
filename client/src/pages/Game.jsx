import { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router';
import WordLane from '../components/WordLane.jsx';
import ScoreBoard from '../components/ScoreBoard.jsx';
import Countdown from '../components/Countdown.jsx';
import BackHome from '../components/BackHome.jsx';
import { useGame } from '../context/GameContext.jsx';

export default function Game() {
  const { code } = useParams();
  const navigate = useNavigate();
  const {
    room,
    session,
    activeWords,
    gameConfig,
    countdown,
    laneFlash,
    submitWord,
    leaveRoom,
  } = useGame();

  const [input, setInput] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (room?.status === 'waiting' || room?.status === 'finished') {
      navigate(room.status === 'finished' ? `/results/${code}` : `/lobby/${code}`);
    }
  }, [room?.status, code, navigate]);

  useEffect(() => {
    inputRef.current?.focus();
  }, [activeWords]);

  const localWord = activeWords[session.playerId];

  const handleInput = (e) => {
    const value = e.target.value;
    setInput(value);

    if (localWord && value.toLowerCase() === localWord.text.toLowerCase()) {
      submitWord(localWord.id, value);
      setInput('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && localWord && input.trim()) {
      submitWord(localWord.id, input);
      setInput('');
    }
  };

  if (!room || !gameConfig) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-white/50">Loading game…</p>
      </div>
    );
  }

  const players = room.players;

  return (
    <div className="min-h-screen flex flex-col py-6 px-4 max-w-5xl mx-auto">
      <BackHome onLeave={leaveRoom} />
      <Countdown seconds={countdown} />

      <header className="text-center mb-6">
        <h1 className="font-display text-2xl text-neon-pink">TypeBeat</h1>
        <p className="text-white/40 text-sm capitalize">{room.difficulty} mode</p>
      </header>

      <ScoreBoard players={players} localPlayerId={session.playerId} />

      <div className="flex-1 flex flex-col justify-center gap-8 mt-8">
        {players.map((player) => (
          <WordLane
            key={player.id}
            word={activeWords[player.id]}
            config={gameConfig}
            isLocal={player.id === session.playerId}
            flash={laneFlash[player.id]}
            label={player.name}
          />
        ))}
      </div>

      <div className="mt-8 glass rounded-2xl p-4">
        <label className="text-xs text-white/40 uppercase tracking-wider">
          Type the word when it hits the line
        </label>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          disabled={!localWord}
          placeholder={localWord ? localWord.text : 'Waiting…'}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          className="w-full mt-2 bg-transparent text-2xl font-display outline-none text-neon-pink placeholder:text-white/20 disabled:opacity-40"
        />
        {localWord && (
          <div className="mt-2 flex gap-1 flex-wrap">
            {localWord.text.split('').map((char, i) => {
              const typed = input[i];
              let color = 'text-white/30';
              if (typed) {
                color = typed.toLowerCase() === char.toLowerCase() ? 'text-neon-green' : 'text-neon-miss';
              }
              return (
                <span key={i} className={`font-display text-lg ${color}`}>
                  {char}
                </span>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
