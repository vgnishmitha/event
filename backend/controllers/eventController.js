const Event = require("../models/Event");
const Registration = require("../models/Registration");
const User = require("../models/User");

// Create Event (Organizer only)
exports.createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      startDate,
      endDate,
      location,
      capacity,
      price,
      image,
    } = req.body;

    const event = new Event({
      title,
      description,
      category,
      startDate,
      endDate,
      location,
      capacity,
      price,
      image,
      organizer: req.user.id,
      status: "pending",
    });

    await event.save();
    res.status(201).json(event);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

// Get All Events
exports.getAllEvents = async (req, res) => {
  try {
    const events = await Event.find({ status: "approved" })
      .populate("organizer", "name email")
      .sort({ startDate: 1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

// Get Event by ID
exports.getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate("organizer", "name email phone")
      .populate("registeredUsers", "name email");

    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    res.json(event);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

// Update Event (Organizer only)
exports.updateEvent = async (req, res) => {
  try {
    let event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    if (
      event.organizer.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({ error: "Not authorized" });
    }

    event = Object.assign(event, req.body);
    await event.save();
    res.json(event);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

// Delete Event (Organizer only)
exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    if (
      event.organizer.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({ error: "Not authorized" });
    }

    await Event.findByIdAndDelete(req.params.id);
    res.json({ message: "Event deleted" });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

// Get Organizer's Events
exports.getOrganizerEvents = async (req, res) => {
  try {
    const events = await Event.find({ organizer: req.user.id }).sort({
      createdAt: -1,
    });
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

// Register for Event
exports.registerForEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    if (event.registeredUsers.includes(req.user.id)) {
      return res
        .status(400)
        .json({ error: "Already registered for this event" });
    }

    if (event.registeredUsers.length >= event.capacity) {
      return res.status(400).json({ error: "Event capacity full" });
    }

    event.registeredUsers.push(req.user.id);
    event.attendeeCount = event.registeredUsers.length;
    await event.save();

    // Create registration record
    const registration = new Registration({
      event: event._id,
      user: req.user.id,
    });
    await registration.save();

    res.json({ message: "Registered successfully", event });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

// Cancel Registration
exports.cancelRegistration = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    event.registeredUsers = event.registeredUsers.filter(
      (userId) => userId.toString() !== req.user.id
    );
    event.attendeeCount = event.registeredUsers.length;
    await event.save();

    await Registration.findOneAndDelete({
      event: event._id,
      user: req.user.id,
    });

    res.json({ message: "Cancelled successfully", event });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};
