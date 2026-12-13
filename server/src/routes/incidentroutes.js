import { Router } from "express";
import { body } from "express-validator";
import {
  getIncidents,
  getIncidentById,
  acknowledgeIncident,
  addNote,
} from "../controllers/incidentcontroller.js";
import { idParamValidator, handleValidationErrors } from "../middleware/validateService.js";

const router = Router();

router.get("/", getIncidents);
router.get("/:id", idParamValidator, getIncidentById);
router.patch("/:id/acknowledge", idParamValidator, acknowledgeIncident);
router.post(
  "/:id/notes",
  idParamValidator,
  body("message").trim().notEmpty().withMessage("Message is required"),
  handleValidationErrors,
  addNote
);

export default router;