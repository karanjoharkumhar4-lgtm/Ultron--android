import express from "express";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => res.json({ ok: true, service: "ULTRON API" }));

app.post("/chat", async (req, res) => {
  try {
    const { message, history = [] } = req.body ?? {};
    if (!message) return res.status(400).json({ error: "message is required" });
    if (!process.env.GEMINI_API_KEY) return res.status(503).json({ error: "GEMINI_API_KEY is not configured" });
    const contents = history.slice(-20).map(m => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: String(m.text ?? "").slice(0, 4000) }]
    }));
    if (!contents.length || contents.at(-1)?.parts?.[0]?.text !== message) {
      contents.push({ role: "user", parts: [{ text: message }] });
    }
    const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: "You are ULTRON, a helpful, concise personal AI assistant. Be clear about actions you cannot perform directly. Never claim to have completed an external action unless it has actually been completed." }] },
        contents,
        generationConfig: { temperature: 0.7, maxOutputTokens: 1200 }
      })
    });
    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: data.error?.message || "Gemini request failed" });
    const reply = data.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("") || "I couldn't generate a reply.";
    res.json({ reply });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post("/speak", async (req, res) => {
  try {
    const text = String(req.body?.text || "").slice(0, 2500);
    if (!text) return res.status(400).json({ error: "text is required" });
    if (!process.env.ELEVENLABS_API_KEY || !process.env.ELEVENLABS_VOICE_ID)
      return res.status(503).json({ error: "ElevenLabs credentials are not configured" });
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${process.env.ELEVENLABS_VOICE_ID}`, {
      method: "POST",
      headers: { "xi-api-key": process.env.ELEVENLABS_API_KEY, "Content-Type": "application/json", "Accept": "audio/mpeg" },
      body: JSON.stringify({ text, model_id: "eleven_multilingual_v2", voice_settings: { stability: 0.5, similarity_boost: 0.75 } })
    });
    if (!r.ok) return res.status(r.status).json({ error: await r.text() });
    res.setHeader("Content-Type", "audio/mpeg");
    res.send(Buffer.from(await r.arrayBuffer()));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get("/stocks/:symbol", async (req, res) => {
  try {
    const key = process.env.ALPHA_VANTAGE_API_KEY;
    if (!key) return res.status(503).json({ error: "Configure ALPHA_VANTAGE_API_KEY to enable stock quotes." });
    const symbol = encodeURIComponent(req.params.symbol.toUpperCase());
    const r = await fetch(`https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${key}`);
    const data = await r.json();
    res.json(data);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

const port = Number(process.env.PORT || 3000);
app.listen(port, "0.0.0.0", () => console.log(`ULTRON backend listening on ${port}`));
