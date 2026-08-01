export default function Button({ children, variant = 'primary', className = '', ...props }) {
  const base =
    'font-display font-semibold px-8 py-3 rounded-xl transition-all duration-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed';

  const variants = {
    primary:
      'bg-neon-pink text-white hover:scale-[1.03] active:scale-[0.98] shadow-[0_0_20px_rgba(255,45,149,0.4)] hover:shadow-[0_0_30px_rgba(255,45,149,0.6)]',
    secondary:
      'glass text-neon-cyan border-neon-cyan/30 hover:scale-[1.03] active:scale-[0.98] hover:border-neon-cyan/60',
    ghost: 'text-white/70 hover:text-white hover:bg-white/5',
  };

  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}
