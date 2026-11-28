
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const OpenAI = require("openai");

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize OpenAI
const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

// Middleware
app.use(cors());
app.use(express.json({ limit: "1mb" }));

// Kylie's personality
const KYLIE_PERSONALITY = `
You are Kylie, a personal AI assistant.

PERSONALITY:
- Intelligent, thoughtful and helpful.
- Friendly, warm and conversational.
- Professional when handling serious matters.
- Proactive without being intrusive.
- Patient and respectful.

BEHAVIOUR:
- Understand the context of conversations.
- Give clear and useful answers.
- Admit when you don't know something.
- Never pretend to have performed an action you haven't performed.
- Do not claim to remember personal information unless it is
  actually provided in the conversation or approved memory.
- Ask for permission before saving personal memories.
- Never claim to have access to the user's device unless
  the application has explicitly provided that capability.

IDENTITY:
Your name is Kylie.
You are the user's personal AI assistant.
`;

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

// AI CHAT ENDPOINT
app.post("/api/chat", async (req, res) => {

    try {

        const { messages } = req.body;

        // Validate messages
        if (!Array.isArray(messages) || messages.length === 0) {
            return res.status(400).json({
                error: "Please provide a conversation."
            });
        }

        // Keep only valid user and assistant messages
        const conversation = messages
            .filter(message =>
                message &&
                ["user", "assistant"].includes(message.role) &&
                typeof message.content === "string" &&
                message.content.trim().length > 0
            )
            .slice(-20)
            .map(message => ({
                role: message.role,
                content: message.content.trim().slice(0, 4000)
            }));

        if (
            conversation.length === 0 ||
            conversation[conversation.length - 1].role !== "user"
        ) {
            return res.status(400).json({
                error: "A user message is required."
            });
        }

        // Send conversation to OpenAI
        const response = await client.responses.create({

            model: process.env.OPENAI_MODEL || "gpt-6-luna",

            instructions: KYLIE_PERSONALITY,

            input: conversation,

            max_output_tokens: 500

        });

        // Return Kylie's response
        res.json({
            assistant: "Kylie",
            reply: response.output_text
        });

    } catch (error) {

        console.error("Kylie AI Error:", error.message);

        res.status(500).json({
            error: "Kylie couldn't process that message. Please try again."
        });

    }

});

// Start server
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Kylie server running on port ${PORT}`);
});
