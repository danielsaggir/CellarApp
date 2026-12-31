import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

import authRoutes from "./routes/auth";
import wineRoutes from "./routes/wines";
import aiRoutes from "./routes/ai";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ message: "Wine Cellar — API OK 🍷" });
});

app.use("/auth", authRoutes);
app.use("/wines", wineRoutes);
app.use(aiRoutes);

// Keep API errors JSON: a malformed request body or an unexpected route
// failure otherwise falls through to Express's default HTML error page,
// which the client cannot parse.
app.use(
  (
    err: unknown,
    _req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    if (res.headersSent) return next(err);
    const isBadJson =
      err instanceof SyntaxError &&
      (err as { type?: string }).type === "entity.parse.failed";
    if (!isBadJson) console.error(err);
    res.status(isBadJson ? 400 : 500).json({
      error: isBadJson ? "Invalid JSON body" : "Internal server error",
    });
  }
);

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
