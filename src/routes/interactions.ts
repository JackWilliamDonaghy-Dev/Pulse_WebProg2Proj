
import { Router } from "express";
import { InteractionController } from "../controllers/interactions"
import { validate } from "../middleware/validate.middleware";
import { createInteractionZSchema, updateInteractionZSchema } from "../models/interaction";
import { authenticateJWT } from '../middleware/auth.middleware';

const router = Router();
const controller = new InteractionController();

router.get("/", authenticateJWT, controller.getInteractions);
router.get("/:id", authenticateJWT, controller.getInteractionById);
router.post("/", authenticateJWT, validate(createInteractionZSchema), controller.createInteraction);
router.put("/:id", authenticateJWT, validate(updateInteractionZSchema), controller.updateInteraction);
router.delete("/:id", authenticateJWT, controller.deleteInteraction);

export default router;
