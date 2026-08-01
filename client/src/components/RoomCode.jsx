import { useState } from 'react';

export default function RoomCode({ code }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <p className="text-white/50 text-sm uppercase tracking-widest">Room Code</p>
      <div className="flex items-center gap-4">
        <span className="font-display text-6xl md:text-7xl font-extrabold text-glow-cyan tracking-[0.3em]">
          {code}
        </span>
        <button
          type="button"
          onClick={copy}
          className="glass px-4 py-2 rounded-lg text-sm text-neon-cyan hover:bg-white/10 transition-colors cursor-pointer"
        >
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
    </div>
  );
}
