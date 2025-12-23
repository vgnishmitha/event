const User = require("../models/User");
const Event = require("../models/Event");
const Registration = require("../models/Registration");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

// Get All Users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

// Get All Events
exports.getAllEvents = async (req, res) => {
  try {
    const events = await Event.find()
      .populate("organizer", "name email")
      .sort({ createdAt: -1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

// Approve Event
exports.approveEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { status: "approved" },
      { new: true }
    );
    res.json(event);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

// Reject Event
exports.rejectEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { status: "rejected" },
      { new: true }
    );
    res.json(event);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

// Delete Event (Admin)
exports.deleteEvent = async (req, res) => {
  try {
    await Event.findByIdAndDelete(req.params.id);
    res.json({ message: "Event deleted" });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

// Block User
exports.blockUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isBlocked: true },
      { new: true }
    ).select("-password");
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

// Unblock User
exports.unblockUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isBlocked: false },
      { new: true }
    ).select("-password");
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

// Get Dashboard Stats
exports.getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalEvents = await Event.countDocuments();
    const upcomingEvents = await Event.countDocuments({
      startDate: { $gt: new Date() },
      status: "approved",
    });
    const totalRegistrations = await Registration.countDocuments();

    res.json({
      totalUsers,
      totalEvents,
      upcomingEvents,
      totalRegistrations,
    });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
};

// Dev-only: Seed an admin user with random credentials or login existing with provided credentials
exports.seedAdmin = async (req, res) => {
  try {
    if (process.env.NODE_ENV === "production") {
      return res
        .status(403)
        .json({ error: "Seeding not allowed in production" });
    }

    const seedSecret = process.env.ADMIN_SEED_SECRET;
    if (seedSecret && req.headers["x-seed-secret"] !== seedSecret) {
      return res.status(401).json({ error: "Invalid admin seed secret" });
    }

    const providedEmail = req.body?.email;
    const providedPassword = req.body?.password;

    // Try to find existing admin with provided email if both email and password are provided
    if (providedEmail && providedPassword) {
      const existingAdmin = await User.findOne({
        email: providedEmail,
        role: "admin",
      });
      if (existingAdmin) {
        // Check password match
        const isMatch = await existingAdmin.comparePassword(providedPassword);
        if (isMatch) {
          // Generate token for existing admin
          const payload = {
            id: existingAdmin._id,
            email: existingAdmin.email,
            role: existingAdmin.role,
          };
          const token = jwt.sign(
            payload,
            process.env.JWT_SECRET || "dev_jwt_secret",
            {
              expiresIn: "7d",
            }
          );
          return res.json({
            message: "Admin authenticated",
            credentials: { email: providedEmail },
            token,
            user: {
              id: existingAdmin._id,
              name: existingAdmin.name,
              email: existingAdmin.email,
              role: existingAdmin.role,
            },
          });
        } else {
          return res
            .status(400)
            .json({ error: "Invalid password for admin user" });
        }
      }
    }

    // Check if any admin exists (for uniqueness in production-like setup)
    const anyAdmin = await User.findOne({ role: "admin" });
    if (anyAdmin && !providedEmail) {
      return res.json({
        message: "Admin already exists",
        email: anyAdmin.email,
      });
    }

    // If we got here, create new admin with provided or generated credentials
    const email =
      providedEmail ||
      `admin+${crypto.randomBytes(4).toString("hex")}@eventease.local`;
    let password = providedPassword;
    if (!password) {
      password = crypto.randomBytes(9).toString("base64");
      password = password.replace(/[^a-zA-Z0-9]/g, "A").slice(0, 12);
    }

    const user = new User({
      name: "Admin User",
      email,
      password,
      role: "admin",
    });
    await user.save();

    const payload = { id: user._id, email: user.email, role: user.role };
    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET || "dev_jwt_secret",
      {
        expiresIn: "7d",
      }
    );

    return res.json({
      message: "Admin seeded",
      credentials: { email, password },
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Admin seed error:", error);
    return res.status(500).json({ error: "Server error" });
  }
};
