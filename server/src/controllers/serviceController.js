import Service from "../models/server.js";
import Check from "../models/check.js";
import Incident from "../models/incident.js";

const ALLOWED_FIELDS = ["name", "url", "intervalSeconds", "failureThreshold", "isActive"];

const createService = async (req, res, next) => {
  try {
    const { name, url, intervalSeconds, failureThreshold, isActive } = req.body;
    const service = await Service.create({
      name,
      url,
      intervalSeconds,
      failureThreshold,
      isActive,
    });
    res.status(201).json(service);
  } catch (err) {
    next(err);
  }
};

const getServices = async (req, res, next) => {
  try {
    const services = await Service.find();
    res.json(services);
  } catch (err) {
    next(err);
  }
};

const getServiceById = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      const err = new Error("Service not found");
      err.statusCode = 404;
      return next(err);
    }
    res.json(service);
  } catch (err) {
    next(err);
  }
};

const updateService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      const err = new Error("Service not found");
      err.statusCode = 404;
      return next(err);
    }
    // whitelist fields
    const updates = {};
    for (const f of ALLOWED_FIELDS) {
      if (req.body[f] !== undefined) updates[f] = req.body[f];
    }
    const updated = await Service.findByIdAndUpdate(
      service._id,
      updates,
      { returnDocument: "after", runValidators: true }
    );
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

const deleteService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      const err = new Error("Service not found");
      err.statusCode = 404;
      return next(err);
    }
    await Check.deleteMany({ service: req.params.id });
    await Incident.deleteMany({ service: req.params.id });
    await Service.findByIdAndDelete(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

export { createService, getServices, getServiceById, updateService, deleteService };
