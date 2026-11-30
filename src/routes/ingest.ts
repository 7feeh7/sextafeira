import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { runIngest } from '@/services/ingest';

const namespaceSchema = z.string().trim().min(1).max(100);

export const ingestRoutes: FastifyPluginAsyncZod = async (fastify) => {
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
};