import { useEffect, useRef, useState } from 'react';
import HitLine from './HitLine.jsx';
import { getWordX } from '../lib/animation.js';

export default function WordLane({
  word,
  config,
  isLocal,
  flash,
  label,
}) {
  const laneRef = useRef(null);
  const [position, setPosition] = useState(0);
  const [laneWidth, setLaneWidth] = useState(1000);

  useEffect(() => {
    const updateWidth = () => {
      if (laneRef.current) {
        setLaneWidth(laneRef.current.offsetWidth);
      }
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  useEffect(() => {
    if (!word) return;

    let frame;
    const animate = () => {
      setPosition(getWordX(word, Date.now(), laneWidth, config));
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [word, config, laneWidth]);

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-white/40 px-2 font-display uppercase tracking-wider">
        {label}
        {isLocal && <span className="text-neon-pink ml-2">← Your lane</span>}
      </p>
      <div
        ref={laneRef}
        className={`relative h-24 rounded-xl overflow-hidden glass border border-white/5 ${
          flash === 'perfect' ? 'flash-perfect' : flash === 'miss' ? 'flash-miss' : ''
        }`}
      >
        <HitLine />
        <div className="absolute inset-0 bg-gradient-to-r from-neon-cyan/5 via-transparent to-neon-pink/5" />

        {word && (
          <div
            className={`absolute top-1/2 -translate-y-1/2 font-display text-2xl md:text-3xl font-bold whitespace-nowrap ${
              isLocal ? 'word-glow text-neon-pink' : 'word-glow-cyan text-neon-cyan'
            }`}
            style={{ left: position, transform: 'translateY(-50%)' }}
          >
            {word.text}
          </div>
        )}

        {!word && (
          <div className="absolute inset-0 flex items-center justify-center text-white/20 text-sm">
            Waiting for next word…
          </div>
        )}
      </div>
    </div>
  );
}
