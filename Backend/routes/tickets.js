const express = require("express");
const router = express.Router();
const Ticket = require("../models/Ticket");

const PRIORITY_TARGETS = {
  urgent: 60,
  high: 240,
  medium: 1440,
  low: 4320,
};

const STATUS_ORDER = ["open", "in_progress", "resolved", "closed"];

const VALID_TRANSITIONS = {
  open: ["in_progress"],
  in_progress: ["open", "resolved"],
  resolved: ["in_progress", "closed"],
  closed: ["resolved"],
};

function computeDerived(ticket) {
  const obj = ticket.toObject ? ticket.toObject() : { ...ticket };
  const now = new Date();
  const created = new Date(obj.createdAt);

  if (obj.resolvedAt) {
    obj.ageMinutes = Math.floor(
      (new Date(obj.resolvedAt) - created) / 60000
    );
  } else {
    obj.ageMinutes = Math.floor((now - created) / 60000);
  }

  const targetMinutes = PRIORITY_TARGETS[obj.priority];

  if (obj.status === "resolved" || obj.status === "closed") {
    if (obj.resolvedAt) {
      const resolveTime = Math.floor(
        (new Date(obj.resolvedAt) - created) / 60000
      );
      obj.slaBreached = resolveTime > targetMinutes;
    } else {
      obj.slaBreached = obj.ageMinutes > targetMinutes;
    }
  } else {
    obj.slaBreached = obj.ageMinutes > targetMinutes;
  }

  delete obj.__v;
  delete obj.id;
  return obj;
}

router.post("/", async (req, res) => {
  try {
    const { subject, description, customerEmail, priority, status } = req.body;

    if (!subject || !subject.trim()) {
      return res.status(400).json({ error: "Subject is required" });
    }
    if (!description || !description.trim()) {
      return res.status(400).json({ error: "Description is required" });
    }
    if (!customerEmail || !customerEmail.trim()) {
      return res.status(400).json({ error: "Customer email is required" });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
      return res.status(400).json({ error: "Invalid email address" });
    }
    if (!priority) {
      return res.status(400).json({ error: "Priority is required" });
    }
    if (!["low", "medium", "high", "urgent"].includes(priority)) {
      return res.status(400).json({
        error: "Priority must be one of: low, medium, high, urgent",
      });
    }
    if (status && !["open", "in_progress", "resolved", "closed"].includes(status)) {
      return res.status(400).json({
        error: "Status must be one of: open, in_progress, resolved, closed",
      });
    }

    const ticket = new Ticket({
      subject: subject.trim(),
      description: description.trim(),
      customerEmail: customerEmail.trim(),
      priority,
      status: status || "open",
    });

    const saved = await ticket.save();
    res.status(201).json(computeDerived(saved));
  } catch (err) {
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ error: messages.join(", ") });
    }
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/stats", async (req, res) => {
  try {
    const allTickets = await Ticket.find();
    const enriched = allTickets.map(computeDerived);

    const statusCounts = { open: 0, in_progress: 0, resolved: 0, closed: 0 };
    const priorityCounts = { low: 0, medium: 0, high: 0, urgent: 0 };
    let breachedCount = 0;

    for (const t of enriched) {
      statusCounts[t.status] = (statusCounts[t.status] || 0) + 1;
      priorityCounts[t.priority] = (priorityCounts[t.priority] || 0) + 1;
      if (t.slaBreached && t.status !== "resolved" && t.status !== "closed") {
        breachedCount++;
      }
    }

    res.json({
      totalTickets: allTickets.length,
      byStatus: statusCounts,
      byPriority: priorityCounts,
      currentlyBreached: breachedCount,
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/", async (req, res) => {
  try {
    const filter = {};

    if (req.query.status) {
      if (!["open", "in_progress", "resolved", "closed"].includes(req.query.status)) {
        return res.status(400).json({ error: "Invalid status filter" });
      }
      filter.status = req.query.status;
    }

    if (req.query.priority) {
      if (!["low", "medium", "high", "urgent"].includes(req.query.priority)) {
        return res.status(400).json({ error: "Invalid priority filter" });
      }
      filter.priority = req.query.priority;
    }

    let tickets = await Ticket.find(filter).sort({ createdAt: -1 });
    let enriched = tickets.map(computeDerived);

    if (req.query.breached === "true") {
      enriched = enriched.filter((t) => t.slaBreached);
    }

    res.json(enriched);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ error: "Ticket not found" });
    }

    const updates = req.body;

    if (updates.status && updates.status !== ticket.status) {
      const allowed = VALID_TRANSITIONS[ticket.status];
      if (!allowed || !allowed.includes(updates.status)) {
        return res.status(400).json({
          error: `Invalid status transition: ${ticket.status} → ${updates.status}. Allowed transitions: ${(allowed || []).join(", ")}`,
        });
      }

      ticket.status = updates.status;

      if (updates.status === "resolved") {
        ticket.resolvedAt = new Date();
      }

      if (
        ticket.resolvedAt &&
        STATUS_ORDER.indexOf(updates.status) < STATUS_ORDER.indexOf("resolved")
      ) {
        ticket.resolvedAt = null;
      }
    }

    if (updates.subject !== undefined) ticket.subject = updates.subject;
    if (updates.description !== undefined) ticket.description = updates.description;
    if (updates.customerEmail !== undefined) ticket.customerEmail = updates.customerEmail;
    if (updates.priority !== undefined) {
      if (!["low", "medium", "high", "urgent"].includes(updates.priority)) {
        return res.status(400).json({
          error: "Priority must be one of: low, medium, high, urgent",
        });
      }
      ticket.priority = updates.priority;
    }

    const saved = await ticket.save();
    res.json(computeDerived(saved));
  } catch (err) {
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ error: messages.join(", ") });
    }
    if (err.name === "CastError") {
      return res.status(400).json({ error: "Invalid ticket ID" });
    }
    res.status(500).json({ error: "Server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const ticket = await Ticket.findByIdAndDelete(req.params.id);
    if (!ticket) {
      return res.status(404).json({ error: "Ticket not found" });
    }
    res.json({ message: "Ticket deleted successfully" });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ error: "Invalid ticket ID" });
    }
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
