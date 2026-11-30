import { app } from './app';
import { logger } from './config/logger';

const PORT = Number(process.env.PORT) || 3000;

async function main() {
    try {
        const host = await app.listen({ port: PORT, host: '0.0.0.0' });
        logger.info(`Server is running on ${host}`);
        logger.info(`Docs available at: http://localhost:${PORT}/docs`);
    } catch (error) {
        logger.error(error);
    }
}

main();
