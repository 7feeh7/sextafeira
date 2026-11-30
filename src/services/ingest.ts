import type { FastifyInstance } from 'fastify';
import type { PoolClient } from 'pg';
import pgvector from 'pgvector';
import { embed } from './embedding';

type IngestInput = {
    namespace: string | undefined;
    source: string;
    content: string;
};

type ChunkRecord = {
    text: string;
    embedding: number[];
};

function chunk(text: string): string[] {
    const segmenter = new Intl.Segmenter('pt-BR', {
        granularity: 'sentence',
    });

    const chunks = Array.from(segmenter.segment(text))
        .map(({ segment }) => segment.trim())
        .filter((text) => text.length > 10);

    return [...new Set(chunks)];
}

export async function runIngest(db: FastifyInstance['pg'], input: IngestInput) {
    const { namespace, source, content } = input;

    const chunks = chunk(content);

    const records: ChunkRecord[] = [];

    for (const text of chunks) {
        const embedding = await embed(text);
        records.push({ text, embedding });
    }

    await db.transact(async (client: PoolClient) => {
        await client.query(
            `DELETE FROM keywords
             WHERE namespace = $1 AND source = $2`,
            [namespace, source],
        );

        for (const record of records) {
            await client.query(
                `INSERT INTO keywords
                    (namespace, source, text, embedding)
                 VALUES ($1, $2, $3, $4::vector)`,
                [
                    namespace,
                    source,
                    record.text,
                    pgvector.toSql(record.embedding),
                ],
            );
        }
    });

    return {
        namespace,
        source,
        totalChunks: chunks.length,
    };
}
