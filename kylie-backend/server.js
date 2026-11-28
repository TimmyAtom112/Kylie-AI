
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Welcome route
app.get("/", (req, res) => {
    res.json({
        name: "Kylie AI",
        message: "Kylie's backend is running!",
        status: "online"
    });
});

// Health check
app.get("/api/health", (req, res) => {
    res.json({
        status: "healthy",
        assistant: "Kylie"
    });
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Kylie server running on port ${PORT}`);
});
