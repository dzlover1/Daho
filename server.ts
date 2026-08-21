import express, { Request, Response } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialize Gemini AI
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Health Check API
app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// AI InBody Coach & Transformation Insight API
app.post("/api/ai-coach", async (req: Request, res: Response) => {
  try {
    const { participant, history, currentWeek, question } = req.body;

    const ai = getGeminiClient();
    if (!ai) {
      // Fallback rule-based analysis if API key is not configured
      const weightDelta = (participant.currentWeight - participant.startingWeight).toFixed(1);
      const bfDelta = (participant.currentBodyFat - participant.startingBodyFat).toFixed(1);
      const muscleDelta = (participant.currentMuscle - participant.startingMuscle).toFixed(1);

      return res.json({
        analysis: `### 🎯 Assessment for ${participant.name} (Week ${currentWeek})\n\n` +
          `* **Weight Change:** ${Number(weightDelta) > 0 ? "+" : ""}${weightDelta} kg\n` +
          `* **Body Fat % Delta:** ${Number(bfDelta) > 0 ? "+" : ""}${bfDelta}%\n` +
          `* **Skeletal Muscle Delta:** ${Number(muscleDelta) > 0 ? "+" : ""}${muscleDelta} kg\n\n` +
          `**Coach Insights:**\n` +
          `Great commitment! Focus on hitting your daily protein target (1.6g to 2.0g per kg of body weight) with high-quality protein (like Nutrilite All Plant Protein or BodyKey Meal Replacement). Maintain hydration at 2.5–3L daily and ensure 2-3 weekly resistance training sessions to stimulate muscle synthesis while shedding visceral fat!`,
      });
    }

    const prompt = `You are the Head Coach for the AMWAY 8-Week Body Transformation Challenge utilizing InBody Dial metrics.
You provide encouraging, scientifically sound, highly actionable, and empathetic coaching feedback.
Emphasize that this is about BODY COMPOSITION (losing body fat %, preserving or gaining skeletal muscle mass, reducing visceral fat), NOT just dropping weight on a scale.

Participant Data:
Name: ${participant.name} (${participant.gender}, Age ${participant.age}, Height ${participant.height}cm)
Goal: ${participant.goal}
Starting Baseline (Week 0):
- Weight: ${participant.startingWeight} kg
- Body Fat %: ${participant.startingBodyFat} %
- Skeletal Muscle: ${participant.startingMuscle} kg
- Visceral Fat Level: ${participant.startingVisceralFat}

Current Status (Week ${currentWeek}):
- Weight: ${participant.currentWeight} kg
- Body Fat %: ${participant.currentBodyFat} %
- Skeletal Muscle: ${participant.currentMuscle} kg
- Visceral Fat Level: ${participant.currentVisceralFat}

Recent InBody Scan History:
${JSON.stringify(history, null, 2)}

User/Coach Query or Context:
${question || "Provide a comprehensive 8-week challenge progress review with 3 clear actionable tips for nutrition (protein, water, Nutrilite/BodyKey integration), exercise, and InBody consistency."}

Format your response nicely with markdown headers, bullet points, and inspiring coaching tone.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    res.json({ analysis: response.text });
  } catch (error: any) {
    console.error("AI Coach error:", error);
    res.status(500).json({ error: error.message || "Failed to generate AI coaching advice" });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
