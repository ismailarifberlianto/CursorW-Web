import { useEffect } from 'react';
import { useGame } from '../context/GameContext';

export default function ErrorToast() {
  const { error, clearError } = useGame();

  useEffect(() => {
    if (!error) return;
    const t = setTimeout(clearError, 4000);
    return () => clearTimeout(t);
  }, [error, clearError]);

  if (!error) return null;

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] glass border border-neon-miss/50 px-6 py-3 rounded-xl text-neon-miss shadow-lg">
      {error}
    </div>
  );
}
