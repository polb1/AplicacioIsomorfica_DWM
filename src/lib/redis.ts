import { Redis } from "@upstash/redis";

// Reads KV_REST_API_URL and KV_REST_API_TOKEN (Vercel Upstash integration).
export const redis = Redis.fromEnv();
