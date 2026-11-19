import request from "supertest";
import { Types } from "mongoose";
import { app } from "../../app";
import { connectDB, disconnectDB } from "../../config/database";
import { InteractionModel } from "../../models/interaction";
import { PersonModel } from "../../models/people";

const endpoint = "/api/v1/interactions";

beforeAll(connectDB);
afterAll(disconnectDB);

it("filters history by contact, newest first, and blocks deletion while history exists", async () => {
    const data = { firstName: "History test", lastName: "Temporary", frequencyDays: 7 };
    const [one, two] = await PersonModel.create([data, data]);
    const personIds = [one._id, two._id];
    try {
        const create = (personId: string, date: string) =>
            request(app).post(endpoint).send({ personId, date, type: "call" });
        const old = await create(one.id, "2026-11-15");
        const recent = await create(one.id, "2026-11-19");
        const other = await create(two.id, "2026-11-18");
        expect([old.status, recent.status, other.status]).toEqual([201, 201, 201]);

        const history = await request(app).get(endpoint).query({ personId: one.id });
        expect(history.status).toBe(200);
        expect(history.body.map((item: { _id: string }) => item._id)).toEqual([
            recent.body._id, old.body._id,
        ]);
        expect((await request(app).get(endpoint).query({ personId: "invalid" })).status).toBe(400);
        expect((await create(new Types.ObjectId().toString(), "2026-11-19")).status).toBe(404);
        expect((await request(app).delete(`/api/v1/people/${one.id}`)).status).toBe(409);
    } finally {
        await InteractionModel.deleteMany({ personId: { $in: personIds } });
        await PersonModel.deleteMany({ _id: { $in: personIds } });
    }
});
