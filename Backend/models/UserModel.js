
const mongoose = require("mongoose");

// User Schema
const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true
    },

    role: {
        type: String,
        enum: ["admin", "user"],
        default: "user"
    }

}, {
    timestamps: true
});

// User Model
const User = mongoose.model("User", userSchema);

module.exports = User;
