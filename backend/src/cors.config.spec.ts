import { buildCorsOptions, parseCorsOrigins } from './cors.config';

describe('cors.config', () => {
  it('parses comma-separated origins, trims whitespace, strips trailing slashes, and deduplicates', () => {
    const origins = parseCorsOrigins(
      ' https://app.example.com/ , https://preview.example.com///, https://app.example.com ',
      'production',
    );

    expect(origins).toEqual([
      'https://app.example.com',
      'https://preview.example.com',
    ]);
  });

  it('defaults to local Vite dev origins when CORS_ORIGIN is empty outside production', () => {
    expect(parseCorsOrigins(undefined, 'development')).toEqual([
      'http://localhost:5173',
      'http://127.0.0.1:5173',
    ]);
  });

  it('fails closed with an empty allowlist in production when CORS_ORIGIN is empty', () => {
    expect(parseCorsOrigins('', 'production')).toEqual([]);
  });

  it('allows allowlisted origins (with or without trailing slash), allows missing Origin, and rejects unlisted origins without throwing', () => {
    const options = buildCorsOptions(
      'https://nopalai.vercel.app/',
      'production',
    );
    const originFn = options.origin as (
      origin: string | undefined,
      callback: (err: Error | null, allow?: boolean) => void,
    ) => void;

    const results: Array<[Error | null, boolean | undefined]> = [];

    originFn('https://nopalai.vercel.app', (err, allow) =>
      results.push([err, allow]),
    );
    originFn('https://nopalai.vercel.app/', (err, allow) =>
      results.push([err, allow]),
    );
    originFn(undefined, (err, allow) => results.push([err, allow]));
    originFn('https://evil.example.com', (err, allow) =>
      results.push([err, allow]),
    );

    expect(results).toEqual([
      [null, true],
      [null, true],
      [null, true],
      [null, false],
    ]);
  });

  it('explicitly allows Content-Type and Authorization headers and disables credentials', () => {
    const options = buildCorsOptions('https://nopalai.vercel.app', 'production');

    expect(options.allowedHeaders).toEqual(['Content-Type', 'Authorization']);
    expect(options.credentials).toBe(false);
    expect(options.optionsSuccessStatus).toBe(204);
  });
});
