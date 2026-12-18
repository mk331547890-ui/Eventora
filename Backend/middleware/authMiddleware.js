
const jwt = require("jsonwebtoken");

// AUTHENTICATION MIDDLEWARE
const authMiddleware = (req, res, next) => {
    try {
        // Check JWT Secret
        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET is missing.");

            return res.status(500).json({
                success: false,
                message: "Server authentication configuration error."
            });
        }

        // Get Authorization Header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Access denied. Please provide a valid token."
            });
        }

        // Extract Token
        const token = authHeader.slice(7).trim();

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Access denied. Token is missing."
            });
        }

        // Verify Token and Algorithm
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                algorithms: ["HS256"]
            }
        );

        // Validate Token Payload
        if (
            !decoded.id ||
            decoded.role !== "admin"
        ) {
            return res.status(403).json({
                success: false,
                message: "Access denied. Admin permission required."
            });
        }

        // Store Authenticated User
        req.user = {
            id: decoded.id,
            role: decoded.role
        };

        next();

    } catch (error) {
        console.error("JWT Verification Error:", error.message);

        return res.status(401).json({
            success: false,
            message: "Invalid or expired token. Please login again."
        });
    }
};

module.exports = authMiddleware;
