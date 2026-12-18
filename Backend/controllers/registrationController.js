
const Registration = require("../models/Registration");
const Event = require("../models/Event");

// =================================
// CREATE NEW REGISTRATION
// =================================

const createRegistration = async (req, res) => {
    try {

        // Reject invalid request body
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

        const { fullName, email, phone, eventName, seats } = req.body;

        // Ensure all text fields are strings
        if (
            typeof fullName !== "string" ||
            typeof email !== "string" ||
            typeof phone !== "string" ||
            typeof eventName !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid input types."
            });
        }

        // Check required fields
        if (
            !fullName.trim() ||
            !email.trim() ||
            !phone.trim() ||
            !eventName.trim() ||
            seats === undefined ||
            seats === null ||
            seats === ""
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields."
            });
        }

        // Normalize input
        const cleanName = fullName.trim();
        const cleanEmail = email.trim().toLowerCase();
        const cleanPhone = phone.trim();
        const cleanEventName = eventName.trim();

        // Validate field lengths
        if (cleanName.length < 3 || cleanName.length > 50) {
            return res.status(400).json({
                success: false,
                message: "Name must contain 3 to 50 characters."
            });
        }

        if (cleanEmail.length > 100) {
            return res.status(400).json({
                success: false,
                message: "Email is too long."
            });
        }

        if (cleanPhone.length !== 11) {
            return res.status(400).json({
                success: false,
                message: "Phone number must contain 11 digits."
            });
        }

        if (cleanEventName.length > 100) {
            return res.status(400).json({
                success: false,
                message: "Event name is too long."
            });
        }

        // Validate name
        const namePattern = /^[A-Za-z ]{3,50}$/;

        if (!namePattern.test(cleanName)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid name."
            });
        }

        // Validate email
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(cleanEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address."
            });
        }

        // Validate Pakistani phone number
        const phonePattern = /^03[0-9]{9}$/;

        if (!phonePattern.test(cleanPhone)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid phone number."
            });
        }

        // Validate seats
        const seatCount = Number(seats);

        if (
            !Number.isInteger(seatCount) ||
            seatCount < 1 ||
            seatCount > 10
        ) {
            return res.status(400).json({
                success: false,
                message: "Seats must be between 1 and 10."
            });
        }

        // Find event using a fixed field and string value
        // Do not pass user input as a MongoDB query object
        const selectedEvent = await Event.findOne({
            name: cleanEventName
        });

        if (!selectedEvent) {
            return res.status(404).json({
                success: false,
                message: "Selected event not found."
            });
        }

        // Save only validated fields
        const newRegistration = await Registration.create({
            fullName: cleanName,
            email: cleanEmail,
            phone: cleanPhone,
            event: selectedEvent._id,
            seats: seatCount
        });

        return res.status(201).json({
            success: true,
            message: "Registration submitted successfully!",
            registration: newRegistration
        });

    } catch (error) {

        console.error("Registration Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Registration failed. Please try again."
        });

    }
};

// =================================
// GET ALL REGISTRATIONS (ADMIN)
// =================================

const getRegistrations = async (req, res) => {
    try {

        const registrations = await Registration.find()
            .populate("event", "name date location category")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: registrations.length,
            registrations
        });

    } catch (error) {

        console.error("Get Registrations Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch registrations."
        });

    }
};

// =================================
// EXPORT FUNCTIONS
// =================================

module.exports = {
    createRegistration,
    getRegistrations
};