import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { getCorsHeaders, processChatRequest } from "./api/_shared/chatHandler.js";

dotenv.config();

export const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

// Apply CORS headers for /api routes (supports Capacitor Android origin)
app.use("/api", (req, res, next) => {
  const cors = getCorsHeaders(req.headers.origin);
  Object.entries(cors).forEach(([key, value]) => res.setHeader(key, value));
  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }
  next();
});

// Shared /api/chat route
app.post("/api/chat", async (req, res) => {
  try {
    const { status, data } = await processChatRequest(req.body || {});
    return res.status(status).json(data);
  } catch (error: any) {
    return res.status(500).json({ error: error?.message || "Internal server error" });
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
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Clutch AI server running on http://localhost:${PORT}`);
  });
}

if (process.env.NODE_ENV !== "production" || !process.env.VERCEL) {
  startServer();
}
