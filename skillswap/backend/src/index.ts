import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import rateLimit from "express-rate-limit";

import authRoutes from "./routes/auth";
import userRoutes from "./routes/users";
import skillRoutes from "./routes/skills";
import discoverRoutes from "./routes/discover";
import sessionRoutes from "./routes/sessions";
import messageRoutes from "./routes/messages";
import safetyRoutes from "./routes/safety";
import progressRoutes from "./routes/progress";
import coachRoutes from "./routes/coach";
import subscriptionRoutes from "./routes/subscription";
import { errorHandler } from "./middleware/errorHandler";
import { isAiConfigured } from "./services/skillCoach";

const app = express();
const PORT = Number(process.env.PORT) || 4000;
const origins = (process.env.CORS_ORIGIN || "http://localhost:5173").split(",").map((s) => s.trim());

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({ origin: origins, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use("/api", apiLimiter);

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, aiConfigured: isAiConfigured() });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/skills", skillRoutes);
app.use("/api", discoverRoutes);
app.use("/api/sessions", sessionRoutes);
app.use("/api/conversations", messageRoutes);
app.use("/api/safety", safetyRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/coach", coachRoutes);
app.use("/api/subscription", subscriptionRoutes);

app.use((_req, res) => res.status(404).json({ error: "Not found" }));
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`SkillSwap API listening on http://localhost:${PORT}`);
  if (!isAiConfigured()) {
    console.log("SkillCoach is running in demo mode (no ANTHROPIC_API_KEY set).");
  }
});
