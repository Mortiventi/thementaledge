import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

// Load environment variables
dotenv.config();

// Lazy initialize the Gemini Client inside a helper function to avoid crashing at load-time
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is not defined. Please add it in the Secrets panel.');
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for parsing requests
  app.use(express.json());

  // 1. API: Custom dynamic psychological business insight using Gemini
  app.post('/api/gemini/generate-insight', async (req, res) => {
    try {
      const { topic, customContext } = req.body;

      if (!topic) {
        return res.status(400).json({ error: 'Topic is required.' });
      }

      // Check if API key exists
      if (!process.env.GEMINI_API_KEY) {
        // Safe fallbacks in case key is not set during local startup
        return res.json({
          insight: `**Fallback Expert Insight for ${topic}:** Professional success is heavily influenced by how you manage clinical and cognitive stresses. Without a valid Gemini API key configured, we provide this expert advisory: Focus on establishing absolute cognitive boundaries. High-performance situations require a calm, steady hand. Always separate your personal self-worth from tactical performance markers.`,
          actionSteps: [
            "Conduct a daily 5-minute transition ritual to close out your professional identity before reconnecting with personal roles.",
            "Write down your immediate tactical focus in one sentence and eliminate all secondary decision parameters.",
            "Discuss boundary settings with your direct team members to align expectations and minimize toxic conformity."
          ],
          reflectionPrompt: `How would you operate today if you knew that your value as a human being was 100% independent of your company's revenue or metrics?`,
          quote: {
            text: "The greatest weapon against stress is our ability to choose one thought over another.",
            author: "William James"
          }
        });
      }

      const ai = getGeminiClient();

      // System instruction defining the expert performance psychology persona
      const systemInstruction = 
        "You are an elite cognitive and performance psychologist, specializing in advising startup founders, CEOs, and business executives. " +
        "You speak in a sophisticated, clear, and highly professional tone—free of marketing hype or generic life-coach cliches. " +
        "You analyze challenges through the lenses of cognitive science, Acceptance and Commitment Therapy (ACT), and organizational behavior. " +
        "Format your 'insight' using markdown structure (e.g., strong tags, code phrases, clear headings).";

      const prompt = `Provide a premium, clinical performance-psychology insight for the business topic: "${topic}".
${customContext ? `The user provided this specific context or hurdle: "${customContext}". Incorporate advice tailored to this specific scenario.` : ''}

Deliver the response strictly complying with the JSON schema requested, including a rigorous clinical breakdown (insight), 3 highly tactical daily action steps, a profound reflective question, and an inspiring psychological quote.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              insight: {
                type: Type.STRING,
                description: 'The psychological and cognitive breakdown of the topic, written in sophisticated, clinical language with markdown styling.',
              },
              actionSteps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Exactly 3 actionable, highly specific exercises or behaviors the professional can execute today.',
              },
              reflectionPrompt: {
                type: Type.STRING,
                description: 'A profound, introspective, open-ended question that prompts the executive to examine their cognitive biases or behaviors.',
              },
              quote: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING, description: 'An inspiring or anchoring quotation related to the topic.' },
                  author: { type: Type.STRING, description: 'The psychological, historical, or academic author of the quote.' }
                },
                required: ['text', 'author']
              }
            },
            required: ['insight', 'actionSteps', 'reflectionPrompt', 'quote']
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error('Empty response received from Gemini API.');
      }

      const parsedData = JSON.parse(responseText.trim());
      res.json(parsedData);

    } catch (error: any) {
      console.error('Error in /api/gemini/generate-insight:', error);
      res.status(500).json({ 
        error: 'Failed to generate custom performance psychology insight.', 
        details: error.message 
      });
    }
  });

  // 2. API: Newsletter subscription
  app.post('/api/newsletter/subscribe', (req, res) => {
    const { email, preferences } = req.body;
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    
    // Simulating newsletter storage
    console.log(`[Subscription] Successful subscription for: ${email}. Preferences:`, preferences || []);
    
    res.json({ 
      success: true, 
      message: 'Welcome to the Mental Edge community. Your exclusive business psychology dispatch is set to arrive in your inbox.' 
    });
  });

  // Serve static assets or mount Vite dev server
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Mental Edge full-stack server running on http://localhost:${PORT}`);
  });
}

startServer();
