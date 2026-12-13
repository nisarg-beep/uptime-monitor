import "dotenv/config";
import app from "./src/app.js";
import connectDB from "./src/config/db.js";
import { startWorker } from "./src/services/worker.js";

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  startWorker();
};

start();