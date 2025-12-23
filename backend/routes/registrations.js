const express = require("express");
const auth = require("../middleware/auth");
const Registration = require("../models/Registration");
const Event = require("../models/Event");

const router = express.Router();

// Get User's Registrations
router.get("/my-registrations", auth, async (req, res) => {
  try {
    const registrations = await Registration.find({ user: req.user.id })
      .populate({
        path: "event",
        populate: { path: "organizer", select: "name email" },
      })
      .sort({ registrationDate: -1 });

    res.json(registrations);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

// Get Event Registrations (Organizer)
router.get("/event/:eventId", auth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);

    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    if (
      event.organizer.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({ error: "Not authorized" });
    }

    const registrations = await Registration.find({
      event: req.params.eventId,
    }).populate("user", "name email phone");

    res.json(registrations);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
