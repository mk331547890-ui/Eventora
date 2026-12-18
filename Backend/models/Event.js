
const mongoose = require("mongoose");

// Event Schema
const eventSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    date: {
        type: Date,
        required: true
    },

    location: {
        type: String,
        required: true,
        trim: true
    },

    category: {
        type: String,
        required: true,
        enum: ["Wedding", "Concert", "Conference", "Party", "Other"]
    }

}, {
    timestamps: true
});

// Event Model
const Event = mongoose.model("Event", eventSchema);

module.exports = Event;
