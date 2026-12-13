import { InteractionModel, IInteraction } from "../models/interaction";
import { PersonModel } from "../models/people";
import { PersonService } from "./people";
import { NotFoundError } from "../utils/apperrors";

const personService = new PersonService();

export class InteractionService {

    async getAllInteractions(ownerId: string, personId?: string) {

        if (personId) {
            await personService.getPersonById(personId, ownerId);

            return await InteractionModel.find({ personId })
                .sort({ date: -1 })
                .lean();
        }

        const personIds = await PersonModel
            .find({ ownerId })
            .distinct("_id");

        return await InteractionModel.find({
            personId: { $in: personIds }
        })
            .sort({ date: -1 })
            .lean();
    }

    async getInteractionById(id: string, ownerId: string) {

        const interaction = await InteractionModel.findById(id).lean();

        if (!interaction) {
            throw new NotFoundError("Interaction not found");
        }

        await personService.getPersonById(
            interaction.personId.toString(),
            ownerId
        );

        return interaction;
    }

    async createInteraction(data: IInteraction, ownerId: string) {

        await personService.getPersonById(
            data.personId.toString(),
            ownerId
        );

        const interaction = new InteractionModel(data);
        return await interaction.save();
    }

    async updateInteraction(
        id: string,
        data: Partial<Omit<IInteraction, "personId">>,
        ownerId: string
    ) {
        const interaction = await this.getInteractionById(id, ownerId);

        return await InteractionModel.findOneAndUpdate(
            { _id: id, personId: interaction.personId },
            data,
            { returnDocument: "after", runValidators: true }
        ).lean();
    }

    async deleteInteraction(id: string, ownerId: string) {

        const interaction = await this.getInteractionById(id, ownerId);

        return await InteractionModel.findOneAndDelete({
            _id: id,
            personId: interaction.personId
        }).lean();
    }
}