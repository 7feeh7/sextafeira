import type { FastifyInstance } from 'fastify';

export type Message = {
    role: 'user' | 'assistant';
    content: string;
};

type SaveConversationInput = {
    conversationId: string;
    isNew: boolean;
    question: string;
    answer: string;
};

export async function getHistory(
    db: FastifyInstance['pg'],
    conversationId: string,
): Promise<Message[] | null> {
    const conversation = await db.query(
        `SELECT id
         FROM conversations
         WHERE id = $1`,
        [conversationId],
    );

    if (!conversation.rows.length) {
        return null;
    }

    const { rows } = await db.query<Message>(
        `SELECT role, content
         FROM messages
         WHERE conversation_id = $1
         ORDER BY created_at DESC, id DESC
         LIMIT 10`,
        [conversationId],
    );

    return rows.reverse();
}

export async function saveConversation(
    db: FastifyInstance['pg'],
    input: SaveConversationInput,
): Promise<void> {
    const { conversationId, isNew, question, answer } = input;

    await db.transact(async (client) => {
        if (isNew) {
            await client.query(
                `INSERT INTO conversations (id)
                 VALUES ($1)`,
                [conversationId],
            );
        } else {
            await client.query(
                `UPDATE conversations
                 SET updated_at = NOW()
                 WHERE id = $1`,
                [conversationId],
            );
        }

        await client.query(
            `INSERT INTO messages
                (conversation_id, role, content, created_at)
             VALUES
                ($1, 'user', $2, statement_timestamp()),
                ($1, 'assistant', $3,
                 statement_timestamp() + INTERVAL '1 microsecond')`,
            [conversationId, question, answer],
        );
    });
}
