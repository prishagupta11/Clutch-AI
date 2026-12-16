const ALLOWED_ORIGINS = new Set([
  "https://clutch-ai-prisha-gupta.vercel.app",
  "https://localhost",
  "http://localhost",
  "http://localhost:3000",
  "http://localhost:5173",
  "capacitor://localhost",
]);

export function getCorsHeaders(origin) {
  const allowOrigin = origin && ALLOWED_ORIGINS.has(origin) ? origin : "*";
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  };
}

export async function processChatRequest({ contents = [], clientDate }) {
  const geminiKey = process.env.GEMINI_API_KEY;

  const formattedToday =
    clientDate ||
    new Date().toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

  if (!geminiKey) {
    const lastUserText =
      [...contents].reverse().find((m) => m?.role === "user")?.parts?.[0]?.text || "";
    const fallbackPayload = {
      isCalendarTask: false,
      taskTitle: "",
      category: "General",
      dateTarget: "",
      hourSlot: null,
      minuteSlot: null,
      assistantReply: `I'm currently running in offline demo mode because the AI key isn't configured on the server yet.\n\nYou asked: *"${lastUserText.slice(0, 120)}"*\n\nYou can still add and manage your tasks and calendar manually!`,
    };
    return {
      status: 200,
      data: {
        candidates: [{ content: { parts: [{ text: JSON.stringify(fallbackPayload) }] } }],
      },
    };
  }

  const systemInstruction = {
    parts: [
      {
        text: `You are Clutch AI, a friendly and helpful student productivity assistant. The current date context for the user right now is: ${formattedToday}.

CRITICAL INTENT RULES:
1. ONLY return 'isCalendarTask: true' if the user is explicitly asking you to add, schedule, log, or create a new task or event on their calendar.
2. If the user is asking for advice, study tips, explanations, or code help, treat it as a normal chat query with 'isCalendarTask: false' and leave task fields empty/null.
3. When 'isCalendarTask: true', calculate 'dateTarget' relative to ${formattedToday} strictly in YYYY-MM-DD format, set 'hourSlot' (0-23 integer), and set 'minuteSlot' (0-59 integer, e.g. 30 for 2:30 PM, or 0 if on the hour).

Your response MUST be a strict, raw JSON object matching this schema:
{
  "isCalendarTask": true or false,
  "taskTitle": "A clean title of the task (or empty string if false)",
  "category": "University" or "Coding" or "General",
  "dateTarget": "YYYY-MM-DD format string (or empty string if false)",
  "hourSlot": 0 to 23 integer (or null if false),
  "minuteSlot": 0 to 59 integer (or null if false),
  "assistantReply": "Your helpful conversational reply in clean Markdown."
}

Do not wrap your output in markdown code fences. Return raw valid JSON only.`,
      },
    ],
  };

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${geminiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents,
        systemInstruction,
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              isCalendarTask: { type: "BOOLEAN" },
              taskTitle: { type: "STRING" },
              category: { type: "STRING", enum: ["University", "Coding", "General"] },
              dateTarget: { type: "STRING" },
              hourSlot: { type: "INTEGER", nullable: true },
              minuteSlot: { type: "INTEGER", nullable: true },
              assistantReply: { type: "STRING" },
            },
            required: ["isCalendarTask", "taskTitle", "category", "dateTarget", "assistantReply"],
          },
        },
      }),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    return {
      status: response.status,
      data: { error: "AI service could not complete the request.", details: errorText },
    };
  }

  const data = await response.json();
  return { status: 200, data };
}
