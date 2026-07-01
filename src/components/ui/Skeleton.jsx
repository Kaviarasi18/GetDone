export default function Skeleton({ className = "", count = 1 }) {
  if (count > 1) {
    return (
      <>
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className={`skeleton ${className}`} />
        ))}
      </>
    );
  }
  return <div className={`skeleton ${className}`} />;
}
