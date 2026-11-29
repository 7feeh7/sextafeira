import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
    PORT: z.coerce.number(),
    DATABASE_URL: z.string().min(1),
    OPENAI_API_KEY: z.string().min(1),
    OPENAI_EMBEDDING_MODEL: z.string(),
    CHUNK_SIZE: z.coerce.number().int().positive().default(1000),
    CHUNK_OVERLAP: z.coerce.number().int().nonnegative().default(200),
});

export const config = schema.parse(process.env);
