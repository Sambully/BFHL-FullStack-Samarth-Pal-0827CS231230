import TicketCard from "./TicketCard";

const COLUMNS = [
  { key: "open", label: "Open", color: "#3b82f6" },
  { key: "in_progress", label: "In Progress", color: "#f59e0b" },
  { key: "resolved", label: "Resolved", color: "#10b981" },
  { key: "closed", label: "Closed", color: "#6b7280" },
];

export default function Board({ tickets, onUpdate }) {
  const grouped = {};
  COLUMNS.forEach((c) => (grouped[c.key] = []));
  tickets.forEach((t) => {
    if (grouped[t.status]) grouped[t.status].push(t);
  });

  return (
    <div className="board">
      {COLUMNS.map((col) => (
        <div key={col.key} className="board-column">
          <div className="column-header" style={{ borderTopColor: col.color }}>
            <h3>{col.label}</h3>
            <span className="column-count">{grouped[col.key].length}</span>
          </div>
          <div className="column-cards">
            {grouped[col.key].length === 0 ? (
              <p className="empty-col">No tickets</p>
            ) : (
              grouped[col.key].map((ticket) => (
                <TicketCard
                  key={ticket._id}
                  ticket={ticket}
                  onUpdate={onUpdate}
                />
              ))
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
