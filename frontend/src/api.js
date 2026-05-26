import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "https://bfhl-fullstack-samarth-pal-0827cs231230.onrender.com";

const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
});

export const getTickets = (params = {}) => api.get("/tickets", { params });
export const getStats = () => api.get("/tickets/stats");
export const createTicket = (data) => api.post("/tickets", data);
export const updateTicket = (id, data) => api.patch(`/tickets/${id}`, data);
export const deleteTicket = (id) => api.delete(`/tickets/${id}`);
