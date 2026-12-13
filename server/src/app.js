import express from "express";
import cors from "cors";
import serviceRoutes from "./routes/serviceRoutes.js";
import incidentRoutes from "./routes/incidentroutes.js";
import errorHandler from "./middleware/errorHandler.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/services", serviceRoutes);
app.use("/api/incidents", incidentRoutes);

import statsRoutes from "./routes/statsrouter.js";
app.use("/api/stats", statsRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Not found" });
});

// central error middleware (mounted last)
app.use(errorHandler);

export default app;