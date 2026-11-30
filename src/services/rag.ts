import { randomUUID } from 'node:crypto';
import type { FastifyBaseLogger, FastifyInstance } from 'fastify';
import { getHistory, type Message, saveConversation } from './conversation';
import { embed } from './embedding';
import { contextualizeQuestion, generateAnswer } from './generator';
import { search } from './retrieval';

type AskInput = {
    namespace: string;
    question: string;
    conversation_id?: string;
};

export async function ask(
    db: FastifyInstance['pg'],
    input: AskInput,
    parentLog: FastifyBaseLogger,
) {
    const { namespace, question } = input;
    const isNew = !input.conversation_id;
    const conversationId = input.conversation_id ?? randomUUID();
    const log = parentLog.child({ conversationId, namespace });
    const start = performance.now();

    log.info(
        { isNew, questionLength: question.length, conversationId },
        'Iniciando ask',
    );

    let history: Message[] = [];

    if (!isNew) {
        const messages = await getHistory(db, conversationId);

        if (messages === null) {
            log.error(`Conversa não encontrada.`);
            return null;
        }

        history = messages;
    }

    const contextualizedQuestion = await contextualizeQuestion(
        question,
        history,
    );

    const vector = await embed(contextualizedQuestion);
    const contexts = await search(db, vector, namespace, 5);

    log.debug(
        { contexts: contexts.length, topSimilarity: contexts[0]?.similarity },
        'busca concluída',
    );

    const answer = contexts.length
        ? await generateAnswer(question, contexts, history)
        : 'Não encontrei informações na base de conhecimento.';

    await saveConversation(db, {
        conversationId,
        isNew,
        question,
        answer,
    });

    const sources = [...new Set(contexts.map((context) => context.source))];

    log.info(
        {
            contexts: contexts.length,
            sources: sources.length,
            durationMs: Math.round(performance.now() - start),
        },
        'Ask concluido',
    );

    return {
        conversation_id: conversationId,
        answer,
        sources,
    };
}
