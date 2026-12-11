import mongoose from "mongoose";

const serviceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    intervalSeconds: { type: Number, default: 60, min: 10, max: 3600 },
    failureThreshold: { type: Number, default: 3, min: 1, max: 10 },
    isActive: { type: Boolean, default: true },
    status: { type: String, enum: ["unknown", "up", "down"], default: "unknown" },
    consecutiveFailures: { type: Number, default: 0 },
    lastCheckedAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model("Service", serviceSchema);