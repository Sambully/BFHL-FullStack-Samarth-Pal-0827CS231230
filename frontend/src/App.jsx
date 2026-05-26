import { useState, useEffect, useCallback } from "react";
import { getTickets, getStats } from "./api";
import Board from "./components/Board";
import StatsStrip from "./components/StatsStrip";
import Filters from "./components/Filters";
import CreateTicketForm from "./components/CreateTicketForm";
import "./App.css";

function App() {
  const [tickets, setTickets] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({ priority: "", breached: false });
  const [showCreate, setShowCreate] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      setError(null);
      const params = {};
      if (filters.priority) params.priority = filters.priority;
      if (filters.breached) params.breached = "true";

      const [ticketsRes, statsRes] = await Promise.all([
        getTickets(params),
        getStats(),
      ]);
      setTickets(ticketsRes.data);
      setStats(statsRes.data);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load tickets");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const handleCreated = () => {
    setShowCreate(false);
    fetchData();
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-left">
          <h1>🎫 DeskFlow</h1>
          <span className="header-subtitle">Support Ticket Triage Board</span>
        </div>
        <button
          className="create-btn"
          onClick={() => setShowCreate(true)}
        >
          + New Ticket
        </button>
      </header>

      <StatsStrip stats={stats} />
      <Filters filters={filters} onChange={setFilters} />

      {error && <div className="error-banner">{error}</div>}

      {loading ? (
        <div className="loading">
          <div className="spinner" />
          <p>Loading tickets...</p>
        </div>
      ) : (
        <Board tickets={tickets} onUpdate={fetchData} />
      )}

      {showCreate && (
        <CreateTicketForm
          onCreated={handleCreated}
          onClose={() => setShowCreate(false)}
        />
      )}
    </div>
  );
}

export default App;
