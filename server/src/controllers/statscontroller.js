import Check from "../models/check.js";
import Incident from "../models/incident.js";
import Service from "../models/server.js";

const round = (n, digits = 0) =>
  n == null ? null : Math.round(n * 10 ** digits) / 10 ** digits;

export const getStats = async (req, res, next) => {
  try {
    const hours = req.query.hours === undefined ? 24 : Number(req.query.hours);
    if (!Number.isFinite(hours) || hours < 1 || hours > 720) {
      const err = new Error("hours must be a number between 1 and 720");
      err.status = 400;
      return next(err);
    }
    const since = new Date(Date.now() - hours * 3600 * 1000);

    const [services, checkStats, incidentStats, overall, openIncidents] = await Promise.all([
      Service.find().select("name url status"),
      // per service: uptime and response time within the window
      Check.aggregate([
        { $match: { checkedAt: { $gte: since } } },
        {
          $group: {
            _id: "$service",
            totalChecks: { $sum: 1 },
            upChecks: { $sum: { $cond: ["$isUp", 1, 0] } },
            // $avg ignores null, so only successful checks count
            avgResponseTimeMs: { $avg: { $cond: ["$isUp", "$responseTimeMs", null] } },
          },
        },
      ]),
      // per service: resolved incidents and mean time to resolve
      Incident.aggregate([
        { $match: { status: "resolved" } },
        {
          $group: {
            _id: "$service",
            resolvedIncidents: { $sum: 1 },
            mttrMs: { $avg: { $subtract: ["$resolvedAt", "$openedAt"] } },
          },
        },
      ]),
      // across all services
      Incident.aggregate([
        { $match: { status: "resolved" } },
        { $group: { _id: null, mttrMs: { $avg: { $subtract: ["$resolvedAt", "$openedAt"] } } } },
      ]),
      Incident.countDocuments({ status: { $ne: "resolved" } }),
    ]);

    const checksById = new Map(checkStats.map((c) => [String(c._id), c]));
    const incidentsById = new Map(incidentStats.map((i) => [String(i._id), i]));

    const perService = services.map((s) => {
      const c = checksById.get(String(s._id));
      const i = incidentsById.get(String(s._id));
      return {
        serviceId: s._id,
        name: s.name,
        url: s.url,
        status: s.status,
        totalChecks: c?.totalChecks ?? 0,
        uptimePercent: c ? round((c.upChecks / c.totalChecks) * 100, 2) : null,
        avgResponseTimeMs: round(c?.avgResponseTimeMs),
        resolvedIncidents: i?.resolvedIncidents ?? 0,
        mttrSeconds: round(i?.mttrMs / 1000),
      };
    });

    res.json({
      windowHours: hours,
      overall: {
        openIncidents,
        mttrSeconds: round(overall[0]?.mttrMs / 1000),
      },
      services: perService,
    });
  } catch (err) {
    next(err);
  }
};