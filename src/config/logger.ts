import pino from 'pino';
import { config } from './env';

const isDev = process.env.NODE_ENV !== 'production';

export const logger = pino({
    level: config.LOG_LEVEL,
    transport: isDev
        ? {
              target: 'pino-pretty',
              options: {
                  colorize: true,
                  translateTime: 'yyyy-mm-dd HH:MM:ss',
                  ignore: 'pid,hostname',
              },
          }
        : undefined,
});
