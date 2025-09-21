import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();

const app = express();
const PORT = 8080;

app.use(cors());
app.use(express.json());

const API_KEY = process.env.GEMINI_API_KEY;
let conversationHistory = [];

app.get("/", (req, res) => {
  res.send("Gemini API backend is running 🚀");
});

app.post("/api/gemini", async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt) return res.status(400).json({ error: "Prompt is required" });

    conversationHistory.push({ role: "user", text: prompt });

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: conversationHistory.map((msg) => ({
            role: msg.role,
            parts: [{ text: msg.text }],
          })),
        }),
      }
    );

    const data = await response.json();

    if (data.error) return res.status(400).json(data);

    const botReply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "⚠️ No response from Gemini";

    conversationHistory.push({ role: "model", text: botReply });

    console.log("📝 Conversation History:", JSON.stringify(conversationHistory, null, 2));

    res.json(data);
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.post("/api/clear", (req, res) => {
  conversationHistory = [];
  res.json({ message: "Conversation history cleared ✅" });
});

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
