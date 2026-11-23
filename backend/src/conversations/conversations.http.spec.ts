import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '../app.module';

describe('Conversations HTTP Endpoints (MVC + ValidationPipe)', () => {
  let app: INestApplication;
  let baseUrl: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.listen(0);
    const address = app.getHttpServer().address();
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /conversations returns initial seeded list (200)', async () => {
    const res = await fetch(`${baseUrl}/conversations`);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBe(2);
  });

  it('POST /conversations creates new conversation with prompt (201)', async () => {
    const res = await fetch(`${baseUrl}/conversations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Debugging State React & Fetch API',
        mode: 'Coding',
        isPinned: true,
        prompt: 'Bagaimana cara menangani race condition pada useEffect saat fetch data?',
      }),
    });

    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.id).toBe('conv-3');
    expect(body.mode).toBe('Coding');
    expect(body.messageCount).toBe(2);
  });

  it('POST /conversations rejects invalid DTO via Global ValidationPipe (400)', async () => {
    const res = await fetch(`${baseUrl}/conversations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Hi',
        mode: 'ModeTidakValid',
      }),
    });

    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.statusCode).toBe(400);
  });

  it('POST /conversations returns ConflictException on duplicate title (409)', async () => {
    const res = await fetch(`${baseUrl}/conversations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Arsitektur REST API dengan NestJS MVC',
        mode: 'Coding',
      }),
    });

    expect(res.status).toBe(409);
  });

  it('PATCH /conversations/:id updates conversation and appends message (200)', async () => {
    const res = await fetch(`${baseUrl}/conversations/conv-2`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Standar Dokumentasi Proyek Fullstack',
        isPinned: true,
        prompt: 'Bagaimana format penulisan changelog yang rapi?',
      }),
    });

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.title).toBe('Standar Dokumentasi Proyek Fullstack');
    expect(body.isPinned).toBe(true);
    expect(body.messageCount).toBe(4);
  });

  it('DELETE /conversations/:id deletes conversation (200) and subsequent GET returns 404', async () => {
    const delRes = await fetch(`${baseUrl}/conversations/conv-2`, {
      method: 'DELETE',
    });
    expect(delRes.status).toBe(200);

    const getRes = await fetch(`${baseUrl}/conversations/conv-2`);
    expect(getRes.status).toBe(404);
  });
});
