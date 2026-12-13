import { Router } from "express";
import { PersonController } from "../controllers/people";
import { validate } from "../middleware/validate.middleware";
import { createPersonZSchema, updatePersonZSchema } from "../models/people";
import { authenticateJWT } from '../middleware/auth.middleware';

const router = Router();
const controller = new PersonController();

router.get("/", authenticateJWT, controller.getPeople);
router.get("/:id", authenticateJWT, controller.getPersonById);
router.post("/", authenticateJWT, validate(createPersonZSchema), controller.createPerson);
router.put("/:id", authenticateJWT, validate(updatePersonZSchema), controller.updatePerson);
router.delete("/:id", authenticateJWT, controller.deletePerson);

export default router;
