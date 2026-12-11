export function Card({ children, className = "" }) {
  return (
    <div
      className={`rounded-2xl border border-orange-100/80 bg-white shadow-sm transition-shadow duration-200 hover:shadow-lg ${className}`}
    >
      {children}
    </div>
  );
}
