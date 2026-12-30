import {
  BadGatewayException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { AiService, ChatHistoryMessage } from './ai.service';

describe('AiService.generateChatReply', () => {
  const originalFetch = global.fetch;
  const originalEnv = { ...process.env };
  let service: AiService;

  beforeEach(() => {
    process.env.AI_PROVIDER = 'groq';
    process.env.AI_BASE_URL = 'https://api.groq.com/openai/v1/chat/completions';
    process.env.AI_MODEL = 'llama-3.3-70b-versatile';
    process.env.AI_API_KEY = 'test-ai-key';
    service = new AiService();
  });

  afterEach(() => {
    global.fetch = originalFetch;
    process.env = { ...originalEnv };
  });

  it('returns plain chat reply and forwards conversation history to provider', async () => {
    const fetchMock = jest.fn(
      async (_input: RequestInfo | URL, _init?: RequestInit) =>
        new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content:
                    'Closure adalah fungsi yang tetap mengingat scope luarnya.',
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
    );
    global.fetch = fetchMock as typeof fetch;

    const history: ChatHistoryMessage[] = [
      { role: 'user', content: 'Apa itu JavaScript?' },
      { role: 'assistant', content: 'Bahasa pemrograman web.' },
    ];

    const reply = await service.generateChatReply({
      prompt: 'Jelaskan closure secara singkat',
      mode: 'Coding',
      history,
    });

    expect(reply).toBe(
      'Closure adalah fungsi yang tetap mengingat scope luarnya.',
    );

    const requestBody = JSON.parse(
      fetchMock.mock.calls[0][1]?.body as string,
    ) as {
      temperature: number;
      max_tokens: number;
      response_format?: unknown;
      messages: Array<{ role: string; content: string }>;
    };

    expect(requestBody.response_format).toBeUndefined();
    expect(requestBody.max_tokens).toBe(1024);
    expect(requestBody.messages[0].role).toBe('system');
    expect(requestBody.messages.slice(1)).toEqual([
      ...history,
      { role: 'user', content: 'Jelaskan closure secara singkat' },
    ]);
  });

  it('caps forwarded history to the last 12 messages', async () => {
    const fetchMock = jest.fn(
      async (_input: RequestInfo | URL, _init?: RequestInit) =>
        new Response(
          JSON.stringify({
            choices: [{ message: { content: 'OK' } }],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
    );
    global.fetch = fetchMock as typeof fetch;

    const longHistory: ChatHistoryMessage[] = Array.from(
      { length: 20 },
      (_, idx) => ({
        role: idx % 2 === 0 ? 'user' : 'assistant',
        content: `pesan-${idx}`,
      }),
    );

    await service.generateChatReply({
      prompt: 'lanjutkan',
      mode: 'General',
      history: longHistory,
    });

    const requestBody = JSON.parse(
      fetchMock.mock.calls[0][1]?.body as string,
    ) as {
      messages: Array<{ role: string; content: string }>;
    };

    // 1 system + 12 history + 1 current user prompt
    expect(requestBody.messages).toHaveLength(14);
    expect(requestBody.messages[1].content).toBe('pesan-8');
    expect(requestBody.messages[12].content).toBe('pesan-19');
    expect(requestBody.messages[13].content).toBe('lanjutkan');
  });

  it('throws ServiceUnavailableException (503) when AI_API_KEY is missing', async () => {
    process.env.AI_API_KEY = '';

    await expect(
      service.generateChatReply({
        prompt: 'halo',
        mode: 'General',
      }),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
  });

  it('throws BadGatewayException (502) without leaking API key on 401', async () => {
    process.env.AI_API_KEY = 'secret-provider-key-xyz';
    global.fetch = jest.fn(
      async () =>
        new Response(JSON.stringify({ error: 'unauthorized' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        }),
    ) as typeof fetch;

    try {
      await service.generateChatReply({
        prompt: 'halo',
        mode: 'General',
      });
      fail('Should have thrown BadGatewayException');
    } catch (error) {
      expect(error).toBeInstanceOf(BadGatewayException);
      expect((error as Error).message).not.toContain('secret-provider-key-xyz');
    }
  });

  it('throws BadGatewayException (502) when provider returns empty content', async () => {
    global.fetch = jest.fn(
      async () =>
        new Response(
          JSON.stringify({
            choices: [{ message: { content: '   ' } }],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
    ) as typeof fetch;

    await expect(
      service.generateChatReply({
        prompt: 'halo',
        mode: 'General',
      }),
    ).rejects.toBeInstanceOf(BadGatewayException);
  });

  it('retries once on transient HTTP 503 and returns reply when second attempt succeeds', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: 'overloaded' }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            choices: [{ message: { content: 'Berhasil pada percobaan kedua.' } }],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );
    global.fetch = fetchMock as typeof fetch;

    const reply = await service.generateChatReply({
      prompt: 'halo',
      mode: 'General',
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(reply).toBe('Berhasil pada percobaan kedua.');
  });

  it('throws ServiceUnavailableException (503) when HTTP 503 persists after retry', async () => {
    const fetchMock = jest.fn(
      async () =>
        new Response(JSON.stringify({ error: 'overloaded' }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' },
        }),
    );
    global.fetch = fetchMock as typeof fetch;

    await expect(
      service.generateChatReply({
        prompt: 'halo',
        mode: 'General',
      }),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
