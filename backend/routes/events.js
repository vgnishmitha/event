const express = require("express");
const auth = require("../middleware/auth");
const roleCheck = require("../middleware/roleCheck");
const eventController = require("../controllers/eventController");

const router = express.Router();

// Public routes
router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getEventById);

// Protected routes - Organizer
router.post("/", auth, roleCheck(["organizer"]), eventController.createEvent);
router.put("/:id", auth, roleCheck(["organizer"]), eventController.updateEvent);
router.delete(
  "/:id",
  auth,
  roleCheck(["organizer"]),
  eventController.deleteEvent
);
router.get(
  "/organizer/events",
  auth,
  roleCheck(["organizer"]),
  eventController.getOrganizerEvents
);

// Protected routes - User
router.post(
  "/:id/register",
  auth,
  roleCheck(["user"]),
  eventController.registerForEvent
);
router.delete(
  "/:id/cancel-registration",
  auth,
  roleCheck(["user"]),
  eventController.cancelRegistration
);

module.exports = router;
