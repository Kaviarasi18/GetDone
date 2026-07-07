export default function Card({
  children,
  className = "",
  hover = true,
  glow = false,
  padding = "p-6",
  onClick,
}) {
  return (
    <div
      onClick={onClick}
      className={`glass-card ${padding} ${hover ? "hover:translate-y-[-2px]" : ""} ${glow ? "glass-card-glow" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, className = "" }) {
  return (
    <div className={`flex items-start justify-between mb-6 ${className}`}>
      <div>
        <h3 className="text-lg font-bold text-white">{title}</h3>
        {subtitle && <p className="text-sm text-slate-400 mt-1">{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
