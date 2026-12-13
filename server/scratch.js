import "dotenv/config";
import mongoose from "mongoose";
import Service from "./src/models/server.js";
import Check from "./src/models/check.js";
import checkService from "./src/services/checkService.js";
import recordCheck from "./src/services/recordCheck.js";

await mongoose.connect(process.env.MONGO_URI);

const svc = await Service.create({ name: "Scratch", url: "http://localhost:9999", failureThreshold: 3 });

let current = svc;
for (let i = 1; i <= 4; i++) {
  const result = await checkService(current);
  current = await recordCheck(current, result);
  console.log(i, current.status, current.consecutiveFailures);
}

await Check.deleteMany({ service: svc._id });
await Service.findByIdAndDelete(svc._id);
await mongoose.disconnect();