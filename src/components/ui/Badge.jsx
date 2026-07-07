const colorMap = {
  blue: "badge-blue",
  green: "badge-green",
  red: "badge-red",
  amber: "badge-amber",
  pink: "badge-pink",
};

export default function Badge({ children, color = "blue", className = "", dot = false }) {
  return (
    <span className={`badge ${colorMap[color] || colorMap.blue} ${className}`}>
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}
