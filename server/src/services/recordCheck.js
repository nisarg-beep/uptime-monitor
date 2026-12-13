import Check from "/Users/khushijain/Desktop/uptime-monitor/server/src/models/check.js";
import Service from "/Users/khushijain/Desktop/uptime-monitor/server/src/models/server.js";

const recordCheck = async (service, result) => {
  await Check.create({ service: service._id, ...result });

  const consecutiveFailures = result.isUp ? 0 : service.consecutiveFailures + 1;

  let status = service.status;
  if (result.isUp) status = "up";
  else if (consecutiveFailures >= service.failureThreshold) status = "down";

  return Service.findByIdAndUpdate(
    service._id,
    { consecutiveFailures, status, lastCheckedAt: new Date() },
    { returnDocument: "after", runValidators: true }
  );
};

export default recordCheck;