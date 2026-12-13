import Service from "../models/server.js";
import checkService from "./checkService.js";
import recordCheck from "./recordCheck.js";
import handleIncident from "./incidentService.js";

const TICK_MS = 10000;
let running = false;

const isDue = (service, now) =>
  !service.lastCheckedAt ||
  now - service.lastCheckedAt.getTime() >= service.intervalSeconds * 1000;

const runTick = async () => {
  if (running) return; // previous tick still in progress, skip this one
  running = true;

  try {
    const services = await Service.find({ isActive: true });
    const now = Date.now();
    const due = services.filter((s) => isDue(s, now));

    await Promise.all(
        due.map(async (service) => {
          try {
            const result = await checkService(service);
            const updated = await recordCheck(service, result);
            await handleIncident(updated, result);
          } catch (err) {
            console.error(`Check failed for ${service.name}:`, err.message);
          }
        })
      );
  } catch (err) {
    console.error("Worker tick failed:", err.message);
  } finally {
    running = false;
  }
};

export const startWorker = () => {
  console.log(`Worker started (tick every ${TICK_MS / 1000}s)`);
  runTick();
  setInterval(runTick, TICK_MS);
};