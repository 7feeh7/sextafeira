import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { ask } from '@/services/rag';

export const askRoutes: FastifyPluginAsyncZod = async (fastify) => {
    fastify.post(
        '/ask',
        {
            schema: {
                tags: ['ask'],
                summary: 'Consulta à base de conhecimento',
                body: z.object({
                    question: z.string().trim().min(1).max(2000),
                    namespace: z.string().trim().min(1).max(100),
                    conversation_id: z.string().uuid().optional(),
                }),
                response: {
                    200: z.object({
                        conversation_id: z.string().uuid(),
                        answer: z.string(),
                        sources: z.array(z.string()),
                    }),
                    404: z.object({
                        message: z.string(),
                    }),
                },
            },
        },
        async (request, reply) => {
            const result = await ask(fastify.pg, request.body, request.log);

            if (!result) {
                return reply.code(404).send({
                    message: 'Conversa não encontrada.',
                });
            }

            return reply.code(200).send(result);
        },
    );
};
