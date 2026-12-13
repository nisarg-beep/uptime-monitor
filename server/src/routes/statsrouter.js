import { Router } from "express";
import { getStats } from "../controllers/statscontroller.js";

const router = Router();
router.get("/", getStats);

export default router;