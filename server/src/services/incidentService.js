import Incident from "../models/incident.js";

const handleIncident = async (service, result) => {
  const unresolved = await Incident.findOne({
    service: service._id,
    status: { $in: ["open", "acknowledged"] },
  });

  // Service crossed the failure threshold and has no incident yet: open one
  if (service.status === "down" && !unresolved) {
    return Incident.create({
      service: service._id,
      timeline: [
        {
          message: `Opened after ${service.consecutiveFailures} consecutive failures (${result.error || "HTTP " + result.statusCode})`,
        },
      ],
    });
  }

  // Service is back up and an incident is still unresolved: resolve it
  if (result.isUp && unresolved) {
    unresolved.status = "resolved";
    unresolved.resolvedAt = new Date();
    unresolved.timeline.push({ message: "Auto-resolved: service is responding again" });
    return unresolved.save();
  }

  return null;
};

export default handleIncident;