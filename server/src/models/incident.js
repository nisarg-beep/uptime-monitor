import mongoose from "mongoose";

const incidentSchema = new mongoose.Schema({
  service: { type: mongoose.Schema.Types.ObjectId, ref: "Service", required: true },
  status: { type: String, enum: ["open", "acknowledged", "resolved"], default: "open" },
  openedAt: { type: Date, default: Date.now },
  acknowledgedAt: Date,
  resolvedAt: Date,
  timeline: [{ message: String, at: { type: Date, default: Date.now } }],
});

export default mongoose.model("Incident", incidentSchema);