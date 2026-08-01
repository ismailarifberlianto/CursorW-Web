export default function Countdown({ seconds }) {
  if (seconds === null || seconds === undefined) return null;

  const label = seconds === 0 ? 'GO!' : seconds;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stage/80 backdrop-blur-sm">
      <span
        key={label}
        className={`font-display font-extrabold countdown-pop ${
          seconds === 0 ? 'text-neon-green text-glow-cyan text-9xl' : 'text-neon-pink text-glow-pink text-[12rem]'
        }`}
      >
        {label}
      </span>
    </div>
  );
}
