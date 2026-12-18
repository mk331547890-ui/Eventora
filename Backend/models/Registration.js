
const mongoose = require("mongoose");

// Registration Schema
const registrationSchema = new mongoose.Schema({

    fullName: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true
    },

    phone: {
        type: String,
        required: true,
        trim: true
    },

    event: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Event",
        required: true
    },

    seats: {
        type: Number,
        required: true,
        min: 1,
        max: 10
    }

}, {
    timestamps: true
});

// Registration Model
const Registration = mongoose.model(
    "Registration",
    registrationSchema
);

module.exports = Registration;
