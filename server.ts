import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase limit to handle large resumes
app.use(express.json({ limit: "2mb" }));

// Initialize Gemini client on the server
let aiClient: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY environment variable is not set. API calls will fail.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

/**
 * Robustly parses a JSON string, stripping out any potential markdown code blocks,
 * stray text, or conversational text outside the core JSON structure.
 */
function cleanAndParseJSON(text: string): any {
  let cleaned = text.trim();
  
  // Remove markdown code block wrappers (e.g. ```json ... ```) if present
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\n?/i, "");
    cleaned = cleaned.replace(/\n?```$/i, "");
    cleaned = cleaned.trim();
  }
  
  // Find the boundaries of the JSON object or array to exclude extra conversational text
  const firstBrace = cleaned.indexOf("{");
  const firstBracket = cleaned.indexOf("[");
  let startIdx = -1;
  let endIdx = -1;
  
  if (firstBrace !== -1 && (firstBracket === -1 || firstBrace < firstBracket)) {
    startIdx = firstBrace;
    endIdx = cleaned.lastIndexOf("}");
  } else if (firstBracket !== -1) {
    startIdx = firstBracket;
    endIdx = cleaned.lastIndexOf("]");
  }
  
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    cleaned = cleaned.substring(startIdx, endIdx + 1);
  }
  
  return JSON.parse(cleaned);
}

// Define JSON schema for structured roast response
const roastSchema = {
  type: Type.OBJECT,
  properties: {
    score: {
      type: Type.INTEGER,
      description: "Roast score / Toastiness level from 0 (lightly warm) to 100 (burnt to a crisp/absolute charcoal)"
    },
    title: {
      type: Type.STRING,
      description: "A funny, catchy title for their roast level or career persona (e.g., 'The Corporate NPC', 'The Blockchain Buzzword Bubble', 'The Over-Optimistic Intern')"
    },
    overallRoast: {
      type: Type.STRING,
      description: "A brutally honest, funny, sarcastic, and witty paragraph-long roast of their resume content. Be hilarious but specific."
    },
    flaws: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "3 to 5 specific, funny flaws or hilarious observations found in their resume content."
    },
    brutalTruth: {
      type: Type.STRING,
      description: "A short, sarcastic summary of what their resume ACTUALLY says about them behind the jargon."
    },
    constructiveAdvice: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "3 practical, helpful, and constructive suggestions they can actually make to improve their resume."
    },
    alternativeTitles: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "3 funny or brutally honest alternative job titles based on their actual experience and buzzwords."
    }
  },
  required: ["score", "title", "overallRoast", "flaws", "brutalTruth", "constructiveAdvice", "alternativeTitles"]
};

// API Endpoint for roasting resumes
app.post("/api/roast", async (req, res) => {
  try {
    const { resumeText, roastStyle = "balanced", persona = "exhausted-recruiter" } = req.body;

    if (!resumeText || typeof resumeText !== "string" || resumeText.trim() === "") {
      return res.status(400).json({ error: "Missing resume content. Please paste some text or upload a file." });
    }

    const client = getGeminiClient();
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: "GEMINI_API_KEY is not configured. Please add it via the Secrets panel in AI Studio Settings."
      });
    }

    // Persona background definitions
    let personaPrompt = "";
    if (persona === "crypto-vc") {
      personaPrompt = "You are a fast-talking, hyperactive Web3 Venture Capitalist and Meme trader. You use terms like 'giga-brain', 'alpha', 'liquidate', 'coping', and 'pivoting to AI agents'. You roast them for lacking decentralized leverage, working too many normal 9-to-5 jobs, or having low 'financial energy'.";
    } else if (persona === "corporate-boomer") {
      personaPrompt = "You are a traditional, tough-talking Boomer Manager who started working in 1982. You think remote work is a plague, you hate job-hopping (anything under 5 years is 'disloyal'), you value firm handshakes, and you roast their modern frameworks as 'fanciful typing skills'.";
    } else if (persona === "passive-hr") {
      personaPrompt = "You are a passive-aggressive Corporate HR Coordinator. You use toxic positivity, excessive smiley faces, and corporate slogans, but every single sentence is a deeply sarcastic, sharp insult disguised as constructive feedback. You talk about 'circle back', 'touch base', and 'not being a cultural fit'.";
    } else {
      personaPrompt = "You are an exhausted Tech Recruiter who has read 1,000 resume templates today. You are caffeine-crashed, deeply cynical, and have absolute zero patience for generic bullet points like 'collaborated with cross-functional teams' or 'highly motivated'.";
    }

    let stylePrompt = "Be witty, sarcastic, and brutally honest.";
    if (roastStyle === "extra-crispy") {
      stylePrompt = "Unleash absolute destruction. Do not hold back. Be utterly savage, hilarious, and brutally sarcastic. Treat this resume as a crime against typography and career planning.";
    } else if (roastStyle === "constructive") {
      stylePrompt = "Be sarcastic and funny, but lean more towards constructive feedback. Balance the jokes with real, helpful, and actionable career empathy.";
    }

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Roast the following resume content:
      
      --- RESUME START ---
      ${resumeText}
      --- RESUME END ---`,
      config: {
        systemInstruction: `${personaPrompt}
        
        Your job is to look at a resume and write a hilarious, witty, and highly descriptive roast in JSON format according to the schema.
        
        CRITICAL FORMATTING RULES:
        - Your entire output MUST be a single valid JSON object matching the provided schema.
        - Do NOT include any conversational text, explanations, or remarks outside of the JSON block.
        - Do NOT wrap your JSON response in markdown code fences or backticks (e.g., do NOT start with \`\`\`json or end with \`\`\`).
        - Simply output the clean, raw JSON string.
        
        Style guidelines:
        - ${stylePrompt}
        - Focus on empty buzzwords, questionable formatting hints, gaps, over-inflated titles, generic summaries, or funny achievements.
        - Ensure the output is strictly valid JSON according to the schema.
        - Be creative and specific to their actual resume content. Do not output generic template roasts.`,
        responseMimeType: "application/json",
        responseSchema: roastSchema,
        temperature: 1.0,
      }
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("No response generated from Gemini.");
    }

    const roastData = cleanAndParseJSON(responseText);
    return res.json(roastData);

  } catch (error: any) {
    console.error("Error generating roast:", error);
    return res.status(500).json({
      error: "Failed to roast the resume. Please check the content and try again.",
      details: error?.message || String(error)
    });
  }
});

// JSON Schema for Tailor Response
const tailorSchema = {
  type: Type.OBJECT,
  properties: {
    summaryOfAlignment: {
      type: Type.STRING,
      description: "A witty, constructive 2-3 sentence overview of how well their experience matches the target role."
    },
    tailoredBullets: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          originalContext: {
            type: Type.STRING,
            description: "The original resume bullet point or aspect being improved"
          },
          tailoredContext: {
            type: Type.STRING,
            description: "The newly tailored, impact-driven bullet point perfectly aligning with the job description keywords."
          },
          reason: {
            type: Type.STRING,
            description: "A quick, playful reason why this change was made (e.g., 'Replaced empty synergy with quantifiable data-driven leadership')"
          }
        },
        required: ["originalContext", "tailoredContext", "reason"]
      },
      description: "A list of 3-5 key tailored bullet points."
    }
  },
  required: ["summaryOfAlignment", "tailoredBullets"]
};

// JSON Schema for Cover Letter Response
const coverLetterSchema = {
  type: Type.OBJECT,
  properties: {
    subject: {
      type: Type.STRING,
      description: "A catchy, warm, yet professional subject line."
    },
    body: {
      type: Type.STRING,
      description: "The complete body of the cover letter in a warm, witty, confident, first-person tone. Avoid generic template jargon."
    },
    whyItWorksTip: {
      type: Type.STRING,
      description: "A witty tip explaining why this cover letter is designed to catch a recruiter's eye."
    }
  },
  required: ["subject", "body", "whyItWorksTip"]
};

// API Endpoint for Tailoring Resume Bullet Points
app.post("/api/tailor", async (req, res) => {
  try {
    const { resumeText, jobDescription } = req.body;

    if (!resumeText || !jobDescription) {
      return res.status(400).json({ error: "Missing resume content or job description." });
    }

    const client = getGeminiClient();
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: "GEMINI_API_KEY is not configured."
      });
    }

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Resume content:
      ${resumeText}
      
      Target Job Description:
      ${jobDescription}`,
      config: {
        systemInstruction: `You are 'The Tailor', an ultra-sharp AI Resume Optimizer. 
        Analyze the candidate's resume content and the target Job Description.
        Identify 3 to 5 key bullet points or summary points from the candidate's resume that could be rewritten to match the target job description's core responsibilities and keywords.
        Rewrite them to be highly tailored, action-oriented, and filled with impact metrics while preserving the core truth of their actual role (don't make up completely fake jobs, just reframe existing elements beautifully).
        
        CRITICAL FORMATTING RULES:
        - Your entire output MUST be a single valid JSON object matching the provided schema.
        - Do NOT include any conversational text, explanations, or remarks outside of the JSON block.
        - Do NOT wrap your JSON response in markdown code fences or backticks (e.g., do NOT start with \`\`\`json or end with \`\`\`).
        - Simply output the clean, raw JSON string.
        
        Provide a JSON response matching the schema.`,
        responseMimeType: "application/json",
        responseSchema: tailorSchema,
        temperature: 0.7,
      }
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("No response generated from Gemini.");
    }

    const tailorData = cleanAndParseJSON(responseText);
    return res.json(tailorData);

  } catch (error: any) {
    console.error("Error tailoring resume:", error);
    return res.status(500).json({
      error: "Failed to tailor the resume. Please check the inputs and try again.",
      details: error?.message || String(error)
    });
  }
});

// API Endpoint for generating Cover Letters
app.post("/api/cover-letter", async (req, res) => {
  try {
    const { resumeText, jobDescription, tone = 50 } = req.body;

    if (!resumeText || !jobDescription) {
      return res.status(400).json({ error: "Missing resume content or job description." });
    }

    const client = getGeminiClient();
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: "GEMINI_API_KEY is not configured."
      });
    }

    // Dynamic Tone Instruction based on Tone slider (0 to 100)
    let tonePrompt = "";
    if (tone < 25) {
      tonePrompt = "The tone must be extremely professional, polite, and respectful. Focus on standard corporate decorum, sophisticated vocabulary, and clear structural elegance. Keep it fully serious, polite, and completely safe.";
    } else if (tone < 50) {
      tonePrompt = "The tone must be balanced, warm, and highly professional yet friendly. Avoid overly dry text, but don't be overly silly. Keep it personable, welcoming, and authentic.";
    } else if (tone < 75) {
      tonePrompt = "The tone must be witty, confident, engaging, and delightfully playful. Use clever phrasing, show authentic personality, and maintain a high-energy corporate vibe.";
    } else {
      tonePrompt = "The tone must be brutally witty, edgy, bold, and delightfully sarcastic! Call out industry clichés, show immense humor and extreme confidence, and write an unforgettable, high-energy letter that stands out by breaking traditional rules completely.";
    }

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Candidate Resume:
      ${resumeText}
      
      Target Job Description:
      ${jobDescription}`,
      config: {
        systemInstruction: `You are 'The Cover Letter Generator'. 
        Write a punchy, high-impact cover letter tailored to the provided job description based on the candidate's resume details.
        
        Tone guideline: ${tonePrompt}
        
        Write in the first-person (I/me/my). Make sure it feels highly customized to show passion for the specific role.
        Avoid general clichés, generic greetings (like 'Dear Hiring Manager' - use something fresher or address the specific team), and overly dry lists of responsibilities.
        Include a witty explanation of why this specific cover letter is bound to work.
        
        CRITICAL FORMATTING RULES:
        - Your entire output MUST be a single valid JSON object matching the provided schema.
        - Do NOT include any conversational text, explanations, or remarks outside of the JSON block.
        - Do NOT wrap your JSON response in markdown code fences or backticks (e.g., do NOT start with \`\`\`json or end with \`\`\`).
        - Simply output the clean, raw JSON string.
        
        Provide a JSON response matching the schema.`,
        responseMimeType: "application/json",
        responseSchema: coverLetterSchema,
        temperature: 0.85,
      }
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("No response generated from Gemini.");
    }

    const coverLetterData = cleanAndParseJSON(responseText);
    return res.json(coverLetterData);

  } catch (error: any) {
    console.error("Error generating cover letter:", error);
    return res.status(500).json({
      error: "Failed to generate cover letter. Please check the inputs and try again.",
      details: error?.message || String(error)
    });
  }
});

// Configure Vite middleware or static serving
const startServer = async () => {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Resume Roaster server listening on http://localhost:${PORT}`);
  });
};

startServer();
