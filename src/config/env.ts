import dotenv from "dotenv";

dotenv.config();

const jwtSecret = process.env.JWT_SECRET ?? "";

if (jwtSecret.length < 32) {
    throw new Error("JWT_SECRET must be at least 32 characters");
}

export const env = {
    port: Number(process.env.PORT ?? 3001),
    nodeEnv: process.env.NODE_ENV ?? "development",
    mongoURI: process.env.MONGODB_URI ?? "",
    jwtSecret: jwtSecret,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "30m"
};
