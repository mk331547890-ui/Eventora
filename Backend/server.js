
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
require("dotenv").config();

// Import Database Connection
const connectDB = require("./config/db");

// Import Routes
const authRoutes = require("./routes/authRoutes");
const eventRoutes = require("./routes/eventRoutes");
const registrationRoutes = require("./routes/registrationRoutes");

// Import Authentication Middleware
const authMiddleware = require("./middleware/authMiddleware");

// Create Express Application
const app = express();

// =================================
// SECURITY MIDDLEWARE
// =================================

// Helmet Security Headers + Content Security Policy
app.use(
    helmet({
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],

                scriptSrc: [
                    "'self'",
                    "https://cdn.jsdelivr.net"
                ],

                styleSrc: [
                    "'self'",
                    "https://cdn.jsdelivr.net",
                    "https://fonts.googleapis.com"
                ],

                fontSrc: [
                    "'self'",
                    "https://fonts.gstatic.com",
                    "data:"
                ],

                imgSrc: [
                    "'self'",
                    "data:",
                    "https:"
                ],

                connectSrc: [
                    "'self'",
                    "http://localhost:5000",
                    "http://127.0.0.1:5000"
                ],

                objectSrc: ["'none'"],
                frameSrc: ["'none'"],
                baseUri: ["'self'"],
                formAction: ["'self'"],
                frameAncestors: ["'none'"]
            }
        }
    })
);

// CORS Configuration
app.use(
    cors({
        origin: [
            "http://127.0.0.1:5500",
            "http://localhost:5500",
            "http://localhost:5501"
        ],
        methods: ["GET", "POST", "PUT", "DELETE"],
        allowedHeaders: [
            "Content-Type",
            "Authorization",
            "x-admin-setup-key"
        ]
    })
);

// =================================
// GENERAL MIDDLEWARE
// =================================

app.use(express.json({ limit: "10kb" }));

app.use(
    express.urlencoded({
        extended: true,
        limit: "10kb"
    })
);

// =================================
// HOME ROUTE
// =================================

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to Eventora API!"
    });
});

// =================================
// API ROUTES
// =================================

app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/registrations", registrationRoutes);

// =================================
// PROTECTED ADMIN DASHBOARD
// =================================

app.get(
    "/api/admin/dashboard",
    authMiddleware,
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "Welcome to Eventora Admin Dashboard!",
            admin: req.user
        });
    }
);

// =================================
// INVALID ROUTE HANDLER
// =================================

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found."
    });
});

// =================================
// GLOBAL ERROR HANDLER
// =================================

app.use((err, req, res, next) => {
    console.error("Server Error:", err.message);

    res.status(err.status || 500).json({
        success: false,
        message: "An internal server error occurred."
    });
});

// =================================
// SERVER PORT
// =================================

const PORT = process.env.PORT || 5000;

// =================================
// START SERVER
// =================================

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Eventora Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
