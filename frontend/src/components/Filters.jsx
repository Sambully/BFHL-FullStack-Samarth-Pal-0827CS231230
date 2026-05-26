const PRIORITIES = ["", "low", "medium", "high", "urgent"];

export default function Filters({ filters, onChange }) {
  return (
    <div className="filters-bar">
      <div className="filter-group">
        <label htmlFor="filter-priority">Priority</label>
        <select
          id="filter-priority"
          value={filters.priority}
          onChange={(e) => onChange({ ...filters, priority: e.target.value })}
        >
          <option value="">All</option>
          {PRIORITIES.filter(Boolean).map((p) => (
            <option key={p} value={p}>
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="filter-breached">
          <input
            id="filter-breached"
            type="checkbox"
            checked={filters.breached}
            onChange={(e) =>
              onChange({ ...filters, breached: e.target.checked })
            }
          />
          SLA Breached Only
        </label>
      </div>
    </div>
  );
}
