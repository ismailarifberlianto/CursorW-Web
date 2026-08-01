import { useNavigate } from 'react-router';

export default function BackHome({ onLeave, className = '' }) {
  const navigate = useNavigate();

  const handleClick = () => {
    onLeave?.();
    navigate('/');
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`fixed top-4 left-4 z-40 glass px-4 py-2 rounded-xl text-white/70 hover:text-neon-cyan hover:border-neon-cyan/30 border border-transparent transition-all cursor-pointer text-sm font-display flex items-center gap-1.5 ${className}`}
    >
      <span aria-hidden="true">←</span>
      Home
    </button>
  );
}
