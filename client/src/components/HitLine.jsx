export default function HitLine() {
  return (
    <div
      className="absolute top-0 bottom-0 w-1 hit-line-glow z-10"
      style={{ left: '15%' }}
    >
      <div className="absolute inset-0 bg-neon-cyan/80 rounded-full" />
      <div className="absolute -top-1 -bottom-1 -left-1 -right-1 bg-neon-cyan/20 rounded-full blur-sm" />
    </div>
  );
}
