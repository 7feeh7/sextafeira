import type { FastifyInstance } from 'fastify';
import pgvector from 'pgvector';

export type SearchResult = {
    id: string;
    source: string;
    text: string;
    similarity: number;
};

export async function search(
    db: FastifyInstance['pg'],
    vector: number[],
    namespace: string,
    limit = 5,
): Promise<SearchResult[]> {
    const { rows } = await db.query<SearchResult>(
        `SELECT
            id,
            source,
            text,
            1 - (embedding <=> $1::vector) AS similarity
         FROM keywords
         WHERE namespace = $2
           AND active = true
         ORDER BY embedding <=> $1::vector
         LIMIT $3`,
        [pgvector.toSql(vector), namespace, limit],
    );

    return rows;
}
