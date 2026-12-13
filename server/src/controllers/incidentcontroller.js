import Incident from "../models/incident.js";

const notFound = () => {
  const err = new Error("Incident not found");
  err.status = 404;
  return err;
};

export const getIncidents = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    const incidents = await Incident.find(filter)
      .populate("service", "name url")
      .sort({ openedAt: -1 });
    res.json(incidents);
  } catch (err) {
    next(err);
  }
};

export const getIncidentById = async (req, res, next) => {
  try {
    const incident = await Incident.findById(req.params.id).populate("service", "name url");
    if (!incident) return next(notFound());
    res.json(incident);
  } catch (err) {
    next(err);
  }
};

export const acknowledgeIncident = async (req, res, next) => {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) return next(notFound());

    if (incident.status !== "open") {
      const err = new Error(`Cannot acknowledge an incident that is ${incident.status}`);
      err.status = 409;
      return next(err);
    }

    incident.status = "acknowledged";
    incident.acknowledgedAt = new Date();
    incident.timeline.push({ message: "Acknowledged" });
    await incident.save();
    res.json(incident);
  } catch (err) {
    next(err);
  }
};

export const addNote = async (req, res, next) => {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) return next(notFound());

    incident.timeline.push({ message: req.body.message });
    await incident.save();
    res.status(201).json(incident);
  } catch (err) {
    next(err);
  }
};