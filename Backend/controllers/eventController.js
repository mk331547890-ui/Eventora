
const mongoose = require("mongoose");
const Event = require("../models/Event");

// =================================
// VALIDATION HELPER FUNCTIONS
// =================================

const allowedCategories = [
    "Wedding",
    "Concert",
    "Conference",
    "Party",
    "Other"
];

const validateEventData = (data) => {

    const { name, date, location, category } = data;

    if (
        typeof name !== "string" ||
        typeof date !== "string" ||
        typeof location !== "string" ||
        typeof category !== "string"
    ) {
        return "All event fields must contain valid text.";
    }

    if (
        !name.trim() ||
        !date.trim() ||
        !location.trim() ||
        !category.trim()
    ) {
        return "All event fields are required.";
    }

    if (name.trim().length < 3 || name.trim().length > 100) {
        return "Event name must contain 3 to 100 characters.";
    }

    if (location.trim().length < 2 || location.trim().length > 100) {
        return "Location must contain 2 to 100 characters.";
    }

    // Require YYYY-MM-DD format and a real calendar date
    const datePattern = /^\d{4}-\d{2}-\d{2}$/;

    if (!datePattern.test(date)) {
        return "Date must be in YYYY-MM-DD format.";
    }

    const parsedDate = new Date(date + "T00:00:00.000Z");

    if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== date
    ) {
        return "Please provide a valid event date.";
    }

    if (!allowedCategories.includes(category)) {
        return "Invalid event category.";
    }

    return null;
};

// =================================
// GET ALL EVENTS
// =================================

const getEvents = async (req, res) => {
    try {

        const events = await Event.find().sort({ date: 1 });

        return res.status(200).json({
            success: true,
            count: events.length,
            events
        });

    } catch (error) {

        console.error("Get Events Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch events."
        });

    }
};

// =================================
// GET SINGLE EVENT BY ID
// =================================

const getEventById = async (req, res) => {
    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID."
            });
        }

        const event = await Event.findById(id);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found."
            });
        }

        return res.status(200).json({
            success: true,
            event
        });

    } catch (error) {

        console.error("Get Event Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch event."
        });

    }
};

// =================================
// CREATE NEW EVENT
// =================================

const createEvent = async (req, res) => {
    try {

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

        const { name, date, location, category } = req.body;

        const eventData = { name, date, location, category };

        const validationError = validateEventData(eventData);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const newEvent = await Event.create({
            name: name.trim(),
            date: new Date(date + "T00:00:00.000Z"),
            location: location.trim(),
            category
        });

        return res.status(201).json({
            success: true,
            message: "Event created successfully!",
            event: newEvent
        });

    } catch (error) {

        console.error("Create Event Error:", error.message);

        return res.status(400).json({
            success: false,
            message: "Unable to create event. Please check your data."
        });

    }
};

// =================================
// UPDATE EVENT
// =================================

const updateEvent = async (req, res) => {
    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID."
            });
        }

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

        // Only allow approved fields
        const allowedFields = ["name", "date", "location", "category"];

        const updateData = {};

        for (const field of allowedFields) {

            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }

        }

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid fields to update."
            });
        }

        // Validate complete event data
        const existingEvent = await Event.findById(id);

        if (!existingEvent) {
            return res.status(404).json({
                success: false,
                message: "Event not found."
            });
        }

        const finalData = {
            name: updateData.name ?? existingEvent.name,
            date: updateData.date ?? new Date(existingEvent.date).toISOString().slice(0, 10),
            location: updateData.location ?? existingEvent.location,
            category: updateData.category ?? existingEvent.category
        };

        const validationError = validateEventData(finalData);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const safeUpdateData = {
            name: finalData.name.trim(),
            date: new Date(finalData.date + "T00:00:00.000Z"),
            location: finalData.location.trim(),
            category: finalData.category
        };

        const updatedEvent = await Event.findByIdAndUpdate(
            id,
            safeUpdateData,
            {
                new: true,
                runValidators: true
            }
        );

        return res.status(200).json({
            success: true,
            message: "Event updated successfully!",
            event: updatedEvent
        });

    } catch (error) {

        console.error("Update Event Error:", error.message);

        return res.status(400).json({
            success: false,
            message: "Unable to update event. Please check your data."
        });

    }
};

// =================================
// DELETE EVENT
// =================================

const deleteEvent = async (req, res) => {
    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID."
            });
        }

        const deletedEvent = await Event.findByIdAndDelete(id);

        if (!deletedEvent) {
            return res.status(404).json({
                success: false,
                message: "Event not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Event deleted successfully!"
        });

    } catch (error) {

        console.error("Delete Event Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to delete event."
        });

    }
};

// =================================
// EXPORT FUNCTIONS
// =================================

module.exports = {
    getEvents,
    getEventById,
    createEvent,
    updateEvent,
    deleteEvent
};