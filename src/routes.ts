import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { runIngest } from './ingest';
import { ask } from './rag';

const namespaceSchema = z.string().trim().min(1).max(100);

export const routes: FastifyPluginAsyncZod = async (fastify) => {
    fastify.post(
        '/ingest',
        {
            schema: {
                tags: ['ingest'],
                summary: 'Ingestão de conhecimento no formato .txt',
                consumes: ['multipart/form-data'],
                response: {
                    201: z.object({ message: z.string() }),
                    400: z.object({ message: z.string() }),
                    413: z.object({ message: z.string() }),
                },
            },
        },
        async (request, reply) => {
            const data: any = await request.file();

            if (!data) {
                return reply.code(400).send({
                    message: 'Nenhum arquivo enviado.',
                });
            }

            const buffer = await data.toBuffer();
            const content = buffer.toString('utf-8');

            const field = data.fields.namespace;

            const namespace = namespaceSchema.safeParse(
                field && !Array.isArray(field) && field.type === 'field'
                    ? field.value
                    : undefined,
            );

            await runIngest(fastify.pg, {
                namespace: namespace.data,
                source: data.filename,
                content,
            });
            return reply.code(201).send({
                message: 'Arquivo recebido com sucesso.',
            });
        },
    );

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
            const result = await ask(fastify.pg, request.body);

            if (!result) {
                return reply.code(404).send({
                    message: 'Conversa não encontrada.',
                });
            }

            return reply.code(200).send(result);
        },
    );
};
