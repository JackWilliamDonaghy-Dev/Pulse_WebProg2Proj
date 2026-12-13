import { PersonModel, IPerson } from "../models/people";
import { InteractionModel } from "../models/interaction";
import {
    ForbiddenError,
    NotFoundError,
    ConflictError
} from "../utils/apperrors";

export class PersonService {

    async getAllPeople(ownerId: string) {
    const people = await PersonModel.find({ ownerId }).lean();

    return await Promise.all(
        people.map(async person => ({
            ...person,
            manualLastContacted: person.lastContacted,
            lastContacted: await this.getLastContacted(
                person._id.toString(),
                person.lastContacted
            )
        }))
    );
}

    async getPersonById(id: string, ownerId: string) {
        const person = await PersonModel.findById(id).lean();

        if (!person) {
            throw new NotFoundError("Person not found");
        }

        if (person.ownerId?.toString() !== ownerId) {
            throw new ForbiddenError(
                "You do not own this contact"
            );
        }

        return {
            ...person,
            manualLastContacted: person.lastContacted,
            lastContacted: await this.getLastContacted(
                person._id.toString(),
                person.lastContacted
            )
        };
    }

    async createPerson(
        personData: Omit<IPerson, "ownerId">,
        ownerId: string
    ) {
        const person = new PersonModel({
            ...personData,
            ownerId
        });

        await person.save();
    return await this.getPersonById(person._id.toString(), ownerId);
    }

    async updatePerson(
        id: string,
        personData: Partial<Omit<IPerson, "ownerId">>,
        ownerId: string
    ) {
        await this.getPersonById(id, ownerId);

        await PersonModel.findOneAndUpdate(
            { _id: id, ownerId },
            personData,
            { returnDocument: "after" }
        );

        return await this.getPersonById(id, ownerId);
    }

    async deletePerson(id: string, ownerId: string) {
        await this.getPersonById(id, ownerId);

        const hasInteractions = await InteractionModel.exists({
            personId: id
        });

        if (hasInteractions) {
            throw new ConflictError(
                "Delete this contact's interactions first"
            );
        }

        return await PersonModel.findOneAndDelete({
            _id: id,
            ownerId
        }).lean();
    }

    //for getting last contacted
    private async getLastContacted(
        personId: string,
        manualDate: Date | null
    ): Promise<Date | null> {

        const latestInteraction = await InteractionModel
            .findOne({ personId })
            .sort({ date: -1 })
            .lean();

        if (!latestInteraction) {
        return manualDate;
        }
        else if (manualDate && manualDate > latestInteraction.date) {
            return manualDate;
        }
        return latestInteraction.date;
    }
}