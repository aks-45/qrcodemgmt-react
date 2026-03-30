import express from "express";
import cors from "cors";
import recordsRouter from "./routes/records.js";
import authRouter from "./routes/auth.js";
import dashboardRouter from "./routes/dashboard.js";
import { requireAuth } from "./middleware/authMiddleware.js";

const app = express();

app.use(cors());
app.use(express.json({ limit: "5mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRouter);
app.use("/api/records", requireAuth, recordsRouter);
app.use("/api/dashboard", requireAuth, dashboardRouter);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected server error occurred."
    }
  });
});

export default app;
