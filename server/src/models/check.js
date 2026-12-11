import mongoose from "mongoose";

const checkSchema = new mongoose.Schema({
  service: { type: mongoose.Schema.Types.ObjectId, ref: "Service", required: true },
  isUp: { type: Boolean, required: true },
  statusCode: Number,
  responseTimeMs: Number,
  error: String,
  checkedAt: { type: Date, default: Date.now },
});

checkSchema.index({ service: 1, checkedAt: -1 });

export default mongoose.model("Check", checkSchema);