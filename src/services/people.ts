import { PersonModel, IPerson } from "../models/people";
import { InteractionModel } from "../models/interaction";
import {
    ForbiddenError,
    NotFoundError,
    ConflictError
} from "../utils/apperrors";

export class PersonService {

    async getAllPeople(ownerId: string) {
        return await PersonModel.find({ ownerId }).lean();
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

        return person;
    }

    async createPerson(
        personData: Omit<IPerson, "ownerId">,
        ownerId: string
    ) {
        const person = new PersonModel({
            ...personData,
            ownerId
        });

        return await person.save();
    }

    async updatePerson(
        id: string,
        personData: Partial<Omit<IPerson, "ownerId">>,
        ownerId: string
    ) {
        await this.getPersonById(id, ownerId);

        return await PersonModel.findOneAndUpdate(
            { _id: id, ownerId },
            personData,
            { returnDocument: "after" }
        ).lean();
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
}