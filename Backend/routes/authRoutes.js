const express = require("express");
const router = express.Router();

const { rateLimit } = require("express-rate-limit");

const {
    registerAdmin,
    loginAdmin
} = require("../controllers/authController");


// =================================
// LOGIN RATE LIMITER
// =================================

const loginLimiter = rateLimit({

    windowMs: 15 * 60 * 1000, // 15 minutes

    limit: 5, // Maximum 5 failed attempts

    standardHeaders: true,

    legacyHeaders: false,

    skipSuccessfulRequests: true,

    message: {
        success: false,
        message: "Too many login attempts. Please try again after 15 minutes."
    }

});


// =================================
// ADMIN REGISTRATION ROUTE
// =================================

router.post("/register", registerAdmin);


// =================================
// ADMIN LOGIN ROUTE
// =================================

router.post("/login", loginLimiter, loginAdmin);


module.exports = router;
