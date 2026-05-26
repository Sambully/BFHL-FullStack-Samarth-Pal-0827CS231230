export default function StatsStrip({ stats }) {
  if (!stats) return null;

  return (
    <div className="stats-strip">
      <div className="stat-item">
        <span className="stat-value">{stats.totalTickets}</span>
        <span className="stat-label">Total</span>
      </div>
      <div className="stat-divider" />
      <div className="stat-item">
        <span className="stat-value stat-open">{stats.byStatus?.open || 0}</span>
        <span className="stat-label">Open</span>
      </div>
      <div className="stat-item">
        <span className="stat-value stat-progress">
          {stats.byStatus?.in_progress || 0}
        </span>
        <span className="stat-label">In Progress</span>
      </div>
      <div className="stat-item">
        <span className="stat-value stat-resolved">
          {stats.byStatus?.resolved || 0}
        </span>
        <span className="stat-label">Resolved</span>
      </div>
      <div className="stat-item">
        <span className="stat-value stat-closed">{stats.byStatus?.closed || 0}</span>
        <span className="stat-label">Closed</span>
      </div>
      <div className="stat-divider" />
      <div className="stat-item breached-stat">
        <span className="stat-value stat-breached">
          {stats.currentlyBreached || 0}
        </span>
        <span className="stat-label">Breached</span>
      </div>
    </div>
  );
}
