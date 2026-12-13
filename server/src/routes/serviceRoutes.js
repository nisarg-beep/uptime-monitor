import { Router } from "express";
import {
  createServiceValidator,
  updateServiceValidator,
  idParamValidator,
} from "../middleware/validateService.js";
import {
  createService,
  getServices,
  getServiceById,
  updateService,
  deleteService,
} from "../controllers/serviceController.js";

const router = Router();

router.post("/", createServiceValidator, createService);
router.get("/", getServices);
router.get("/:id", idParamValidator, getServiceById);
router.put("/:id", updateServiceValidator, updateService);
router.delete("/:id", idParamValidator, deleteService);

export default router;
