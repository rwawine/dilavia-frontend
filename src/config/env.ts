import { z } from "zod";

const envSchema = z.object({
    // Public variables (CLIENT + SERVER)
    NEXT_PUBLIC_API_URL: z.string().url().default("https://dilavia.by/api"),
    NEXT_PUBLIC_BASE_URL: z.string().url().default("https://dilavia.by"),

    // Server-only variables (SERVER)
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    // Add other server secrets here like DB keys, etc. when they appear.
});

const processEnv = {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_BASE_URL: process.env.NEXT_PUBLIC_BASE_URL,
    NODE_ENV: process.env.NODE_ENV,
};

const parsed = envSchema.safeParse(processEnv);

if (!parsed.success) {
    console.error(
        "❌ Invalid environment variables:",
        JSON.stringify(parsed.error.format(), null, 4)
    );
    // In production, we might want to crash, but for dev we warn.
    // throw new Error("Invalid environment variables"); 
}

export const ENV = parsed.success
    ? parsed.data
    : (processEnv as z.infer<typeof envSchema>); // Fallback to processEnv type to avoid TS errors, but alert above triggers.

export const IS_PRODUCTION = ENV.NODE_ENV === "production";
export const IS_DEVELOPMENT = ENV.NODE_ENV === "development";
export const IS_TEST = ENV.NODE_ENV === "test";
