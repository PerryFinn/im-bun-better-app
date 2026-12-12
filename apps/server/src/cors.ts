import { cors } from "@elysiajs/cors";

export const createApiCors = (origin: string): ReturnType<typeof cors> =>
  cors({
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    origin,
  });
