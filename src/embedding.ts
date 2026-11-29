import OpenAI from 'openai';
import { config } from './config';

const openai = new OpenAI({
    apiKey: config.OPENAI_API_KEY,
});

export async function embed(text: string): Promise<number[]> {
    const response = await openai.embeddings.create({
        model: config.OPENAI_EMBEDDING_MODEL,
        input: text,
        dimensions: 1536,
    });

    return response.data[0].embedding;
}
