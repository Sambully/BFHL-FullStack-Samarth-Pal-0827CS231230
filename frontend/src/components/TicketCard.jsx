import { updateTicket, deleteTicket } from "../api";

const VALID_TRANSITIONS = {
  open: ["in_progress"],
  in_progress: ["open", "resolved"],
  resolved: ["in_progress", "closed"],
  closed: ["resolved"],
};

const STATUS_LABELS = {
  open: "Open",
  in_progress: "In Progress",
  resolved: "Resolved",
  closed: "Closed",
};

const PRIORITY_COLORS = {
  urgent: "#ef4444",
  high: "#f97316",
  medium: "#eab308",
  low: "#22c55e",
};

function formatAge(minutes) {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h < 24) return `${h}h ${m}m`;
  const d = Math.floor(h / 24);
  const rh = h % 24;
  return `${d}d ${rh}h`;
}

export default function TicketCard({ ticket, onUpdate }) {
  const transitions = VALID_TRANSITIONS[ticket.status] || [];

  const handleMove = async (newStatus) => {
    try {
      await updateTicket(ticket._id, { status: newStatus });
      onUpdate();
    } catch (err) {
      alert(err.response?.data?.error || "Failed to update ticket");
    }
  };

  const handleDelete = async () => {
    try {
      await deleteTicket(ticket._id);
      onUpdate();
    } catch (err) {
      alert(err.response?.data?.error || "Failed to delete ticket");
    }
  };

  return (
    <div className={`ticket-card ${ticket.slaBreached ? "breached" : ""}`}>
      <div className="ticket-header">
        <h4 className="ticket-subject">{ticket.subject}</h4>
        <span
          className="priority-badge"
          style={{ backgroundColor: PRIORITY_COLORS[ticket.priority] }}
        >
          {ticket.priority}
        </span>
      </div>

      <p className="ticket-email">{ticket.customerEmail}</p>

      <div className="ticket-meta">
        <span className="ticket-age" title="Age of ticket">
          ⏱ {formatAge(ticket.ageMinutes)}
        </span>
        {ticket.slaBreached && (
          <span className="sla-badge" title="SLA Breached">
            ⚠ SLA Breached
          </span>
        )}
      </div>

      <div className="ticket-actions">
        {transitions.map((s) => (
          <button
            key={s}
            className={`action-btn action-${s}`}
            onClick={() => handleMove(s)}
            title={`Move to ${STATUS_LABELS[s]}`}
          >
            → {STATUS_LABELS[s]}
          </button>
        ))}
        <button
          className="action-btn action-delete"
          onClick={handleDelete}
          title="Delete ticket"
        >
          🗑
        </button>
      </div>
    </div>
  );
}
