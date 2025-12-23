const express = require("express");
const auth = require("../middleware/auth");
const roleCheck = require("../middleware/roleCheck");
const adminController = require("../controllers/adminController");

const router = express.Router();

// Dev-only seed route (unprotected) - create a temporary admin with random credentials
router.post("/seed", require("../controllers/adminController").seedAdmin);

// Admin only routes
router.use(auth, roleCheck(["admin"]));

// Users Management
router.get("/users", adminController.getAllUsers);
router.put("/users/:id/block", adminController.blockUser);
router.put("/users/:id/unblock", adminController.unblockUser);

// Events Management
router.get("/events", adminController.getAllEvents);
router.put("/events/:id/approve", adminController.approveEvent);
router.put("/events/:id/reject", adminController.rejectEvent);
router.delete("/events/:id", adminController.deleteEvent);

// Dashboard Stats
router.get("/dashboard/stats", adminController.getDashboardStats);

module.exports = router;
