import type { FastifyBaseLogger, FastifyInstance } from 'fastify';
import type { PoolClient } from 'pg';
import pgvector from 'pgvector';
import { embed } from './embedding';

type IngestInput = {
    namespace: string;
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

export async function runIngest(
    db: FastifyInstance['pg'],
    input: IngestInput,
    log: FastifyBaseLogger,
) {
    const { namespace, source, content } = input;
    const start = performance.now();

    log.info({ bytes: Buffer.byteLength(content) }, 'Ingestao iniciada');

    const chunks = chunk(content);

    if (!chunks.length) {
        log.warn('Nenhum chunk gerado, ingestao ignorada');
        return { namespace, source, totalChunks: 0 };
    }

    const records: ChunkRecord[] = [];

    for (const text of chunks) {
        const embedding = await embed(text);
        records.push({ text, embedding });
    }

    log.debug({ chunks: records.length }, 'Embeddings gerados');

    let replaced = 0;

    await db.transact(async (client: PoolClient) => {
        const deleted = await client.query(
            `DELETE FROM keywords
             WHERE namespace = $1 AND source = $2`,
            [namespace, source],
        );

        replaced = deleted.rowCount ?? 0;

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

    log.info(
        {
            chunks: chunks.length,
            replaced,
            durationMs: Math.round(performance.now() - start),
        },
        'Ingestao concluida',
    );

    return {
        namespace,
        source,
        totalChunks: chunks.length,
    };
}
