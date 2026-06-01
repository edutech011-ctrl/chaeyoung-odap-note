const isDev = process.env.NODE_ENV === 'development';

export const logger = {
  info: (msg: string, ...args: unknown[]) => {
    if (isDev) console.info(`[INFO] ${msg}`, ...args);
  },
  debug: (msg: string, ...args: unknown[]) => {
    if (isDev) console.debug(`[DEBUG] ${msg}`, ...args);
  },
  error: (msg: string, ...args: unknown[]) => {
    console.error(`[ERROR] ${msg}`, ...args);
  },
};
