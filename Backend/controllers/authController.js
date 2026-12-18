
const User = require("../models/UserModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// =================================
// PASSWORD VALIDATION
// =================================

const validatePassword = (password) => {

    // Minimum 8 characters
    // At least one uppercase, lowercase, number and special character

    const passwordPattern =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,64}$/;

    return passwordPattern.test(password);

};


// =================================
// REGISTER ADMIN
// =================================

const registerAdmin = async (req, res) => {
    try {

        // Verify Admin Setup Key
        const setupKey = req.headers["x-admin-setup-key"];

        if (
            !process.env.ADMIN_SETUP_KEY ||
            setupKey !== process.env.ADMIN_SETUP_KEY
        ) {
            return res.status(403).json({
                success: false,
                message: "Admin registration is not authorized."
            });
        }

        // Validate request body
        if (
            !req.body ||
            typeof req.body !== "object" ||
            Array.isArray(req.body)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid request data."
            });
        }

        const { name, email, password } = req.body;

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid input types."
            });
        }

        const cleanName = name.trim();
        const cleanEmail = email.trim().toLowerCase();

        if (!cleanName || !cleanEmail || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields."
            });
        }

        // Validate name
        if (
            cleanName.length < 2 ||
            cleanName.length > 60 ||
            !/^[A-Za-z ]+$/.test(cleanName)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid name."
            });
        }

        // Validate email
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (
            cleanEmail.length > 100 ||
            !emailPattern.test(cleanEmail)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address."
            });
        }

        // Validate password strength
        if (!validatePassword(password)) {
            return res.status(400).json({
                success: false,
                message: "Password must be 8-64 characters and include uppercase, lowercase, number and special character."
            });
        }

        // Check existing admin
        const existingUser = await User.findOne({
            email: cleanEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered."
            });
        }

        // Hash Password with bcrypt
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create Admin
        const newAdmin = await User.create({
            name: cleanName,
            email: cleanEmail,
            password: hashedPassword,
            role: "admin"
        });

        return res.status(201).json({
            success: true,
            message: "Admin registered successfully!",
            admin: {
                id: newAdmin._id,
                name: newAdmin.name,
                email: newAdmin.email,
                role: newAdmin.role
            }
        });

    } catch (error) {

        console.error("Admin Registration Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to register admin."
        });

    }
};


// =================================
// ADMIN LOGIN
// =================================

const loginAdmin = async (req, res) => {
    try {

        // Validate request body
        if (
            !req.body ||
            typeof req.body !== "object" ||
            Array.isArray(req.body)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid request data."
            });
        }

        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid email and password."
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (
            cleanEmail.length > 100 ||
            !emailPattern.test(cleanEmail) ||
            password.length > 64
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        // Check JWT Secret
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is missing.");
        }

        // Find Admin
        const admin = await User.findOne({
            email: cleanEmail,
            role: "admin"
        });

        if (!admin) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        // Compare Password
        const isMatch = await bcrypt.compare(
            password,
            admin.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        // Generate Secure JWT
        const token = jwt.sign(
            {
                id: admin._id.toString(),
                role: admin.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1h",
                algorithm: "HS256"
            }
        );

        return res.status(200).json({
            success: true,
            message: "Admin login successful!",
            token,
            expiresIn: "1h",
            admin: {
                id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role
            }
        });

    } catch (error) {

        console.error("Admin Login Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to process login request."
        });

    }
};


// =================================
// EXPORT FUNCTIONS
// =================================

module.exports = {
    registerAdmin,
    loginAdmin
};
