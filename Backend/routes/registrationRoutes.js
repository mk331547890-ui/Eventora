const express = require("express");

const router = express.Router();

// Import Registration Controller
const {
    createRegistration,
    getRegistrations
} = require("../controllers/registrationController");

// Import Authentication Middleware
const authMiddleware = require("../middleware/authMiddleware");

// PUBLIC ROUTE
// User can register for an event
router.post("/", createRegistration);

// ADMIN PROTECTED ROUTE
// Only admin can view all registrations
router.get("/", authMiddleware, getRegistrations);

module.exports = router;
