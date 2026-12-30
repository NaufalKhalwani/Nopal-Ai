import { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface';

const DEFAULT_DEV_ORIGINS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
];

function normalizeOrigin(origin: string): string {
  return origin.trim().replace(/\/+$/, '');
}

export function parseCorsOrigins(
  rawCorsOrigin?: string,
  nodeEnv?: string,
): string[] {
  const configured = (rawCorsOrigin ?? '')
    .split(',')
    .map(normalizeOrigin)
    .filter(Boolean);

  if (configured.length > 0) {
    return Array.from(new Set(configured));
  }

  return nodeEnv === 'production' ? [] : [...DEFAULT_DEV_ORIGINS];
}

export function buildCorsOptions(
  rawCorsOrigin?: string,
  nodeEnv?: string,
): CorsOptions {
  const allowlist = parseCorsOrigins(rawCorsOrigin, nodeEnv);

  return {
    origin(
      requestOrigin: string | undefined,
      callback: (err: Error | null, allow?: boolean) => void,
    ) {
      if (!requestOrigin) {
        callback(null, true);
        return;
      }

      const normalizedRequestOrigin = normalizeOrigin(requestOrigin);
      callback(null, allowlist.includes(normalizedRequestOrigin));
    },
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: false,
    optionsSuccessStatus: 204,
  };
}
