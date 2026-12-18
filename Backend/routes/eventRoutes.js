const express = require("express");

const router = express.Router();

// Import Event Controller Functions
const {
    getEvents,
    getEventById,
    createEvent,
    updateEvent,
    deleteEvent
} = require("../controllers/eventController");

// Import Authentication Middleware
const authMiddleware = require("../middleware/authMiddleware");

// PUBLIC ROUTES

// Get All Events
router.get("/", getEvents);

// Get Single Event
router.get("/:id", getEventById);


// ADMIN PROTECTED ROUTES

// Create Event
router.post("/", authMiddleware, createEvent);

// Update Event
router.put("/:id", authMiddleware, updateEvent);

// Delete Event
router.delete("/:id", authMiddleware, deleteEvent);

module.exports = router;
