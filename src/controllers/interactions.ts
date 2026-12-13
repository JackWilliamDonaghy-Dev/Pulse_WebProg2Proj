
import { Request, Response } from "express";
import { InteractionService } from "../services/interactions";
import { AppError } from "../utils/apperrors";

const interactionService = new InteractionService();


/**
 * @openapi
 * /interactions:
 *   get:
 *     summary: Get all interactions
 *     tags: [Interactions]
 *     responses:
 *       200:
 *         description: List of interactions
 *       401:
 *         description: Missing, invalid or expired token
 *       500:
 *         description: Server error
 *   post:
 *     summary: Create an interaction
 *     tags: [Interactions]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateInteractionInput'
 *     responses:
 *       201:
 *         description: Interaction created
 *       400:
 *         description: Invalid data
 *       401:
 *         description: Missing, invalid or expired token
 *       500:
 *         description: Server error
 *
 * /interactions/{id}:
 *   get:
 *     summary: Get an interaction by ID
 *     tags: [Interactions]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Interaction found
 *       401:
 *         description: Missing, invalid or expired token
 *       404:
 *         description: Interaction not found
 *       500:
 *         description: Server error
 *   put:
 *     summary: Update an interaction
 *     tags: [Interactions]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateInteractionInput'
 *     responses:
 *       200:
 *         description: Interaction updated
 *       400:
 *         description: Invalid data
 *       401:
 *         description: Missing, invalid or expired token
 *       404:
 *         description: Interaction not found
 *       500:
 *         description: Server error
 *   delete:
 *     summary: Delete an interaction
 *     tags: [Interactions]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Interaction deleted
 *       401:
 *         description: Missing, invalid or expired token
 *       404:
 *         description: Interaction not found
 *       500:
 *         description: Server error
 */

export class InteractionController {

    getInteractions = async (
        req: Request, res: Response
    ): Promise<void> => {

        const personId = req.query.personId;

        if (
            personId !== undefined &&
            (
                typeof personId !== "string" ||
                !/^[a-f\d]{24}$/i.test(personId)
            )
        ) {
            throw new AppError("Invalid person ID", 400);
        }

        const interactions =
            await interactionService.getAllInteractions(
                req.user!.sub,
                personId
            );

        res.status(200).json(interactions);
    };

    getInteractionById = async (
        req: Request, res: Response
    ): Promise<void> => {

        const interaction =
            await interactionService.getInteractionById(
                String(req.params.id),
                req.user!.sub
            );

        res.status(200).json(interaction);
    };

    createInteraction = async (
        req: Request, res: Response
    ): Promise<void> => {

        const interaction =
            await interactionService.createInteraction(
                req.body,
                req.user!.sub
            );

        res.status(201).json(interaction);
    };

    updateInteraction = async (
        req: Request, res: Response
    ): Promise<void> => {

        const interaction =
            await interactionService.updateInteraction(
                String(req.params.id),
                req.body,
                req.user!.sub
            );

        res.status(200).json(interaction);
    };

    deleteInteraction = async (
        req: Request, res: Response
    ): Promise<void> => {

        await interactionService.deleteInteraction(
            String(req.params.id),
            req.user!.sub
        );

        res.status(200).json({
            message: "Interaction deleted"
        });
    };
}
