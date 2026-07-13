export default function StatCard({ icon: Icon, title, value, change, color = 'blue' }) {
  return (
    <div className={`stat-card ${color} animate-slideUp`}>
      <div className="stat-card-header">
        <span className="stat-card-label">{title}</span>
        <div className="stat-card-icon">
          {Icon && <Icon />}
        </div>
      </div>
      <div className="stat-card-value">{value}</div>
      {change !== undefined && change !== null && (
        <span className={`stat-card-change ${change >= 0 ? 'up' : 'down'}`}>
          {change >= 0 ? '↑' : '↓'} {Math.abs(change)}%
        </span>
      )}
    </div>
  );
}
