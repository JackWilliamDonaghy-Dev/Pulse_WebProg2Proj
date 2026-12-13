
import express, { Application, Request, Response } from "express";
import personRoutes from "./routes/people";
import interactionRoutes from "./routes/interactions";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./config/swagger";
import cors from "cors";
import { errorHandler } from "./middleware/error.middleware";
import authRoutes from './routes/auth';

export const app: Application = express();

//Authentication routes

app.use(cors());
app.use(express.json());

app.use((req, _res, next) => {
    console.log(`${req.method} ${req.originalUrl}`);
    next();
});

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/api/v1/auth', authRoutes);
app.use("/api/v1/people", personRoutes);
app.use("/api/v1/interactions", interactionRoutes);

//Old routes for testing purposes
app.get("/api/people", async (_req: Request, res: Response) => {
    res.status(200).json({});
});

app.get("/ping", async (_req: Request, res: Response) => {
    res.status(200).json({ message: "hello from Pulse" });
});


//Error handling middleware should be the last middleware added
app.use(errorHandler);