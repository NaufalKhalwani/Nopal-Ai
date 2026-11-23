import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { ConversationsService } from './conversations.service';

describe('ConversationsService', () => {
  let service: ConversationsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ConversationsService],
    }).compile();

    service = module.get<ConversationsService>(ConversationsService);
  });

  it('returns seeded conversations sorted by pinned status', () => {
    const list = service.findAll();
    expect(list.length).toBeGreaterThanOrEqual(2);
    expect(list[0].isPinned).toBe(true);
  });

  it('creates a conversation with initial prompt and generates assistant reply', () => {
    const created = service.create({
      title: 'Rangkuman Materi Struktur Data',
      mode: 'Akademik',
      isPinned: false,
      prompt: 'Jelaskan perbedaan cara kerja Stack dan Queue.',
    });

    expect(created.id).toBeDefined();
    expect(created.mode).toBe('Akademik');
    expect(created.messageCount).toBe(2);
    expect(created.messages[0].role).toBe('user');
    expect(created.messages[1].role).toBe('assistant');
  });

  it('throws ConflictException when creating duplicate conversation title', () => {
    expect(() =>
      service.create({
        title: 'Arsitektur REST API dengan NestJS MVC',
        mode: 'Coding',
      }),
    ).toThrow(ConflictException);
  });

  it('throws NotFoundException when finding, updating, or deleting unknown ID', () => {
    expect(() => service.findOne('conv-999')).toThrow(NotFoundException);
    expect(() =>
      service.update('conv-999', { title: 'Judul Baru Valid' }),
    ).toThrow(NotFoundException);
    expect(() => service.remove('conv-999')).toThrow(NotFoundException);
  });

  it('throws BadRequestException when updating with empty payload', () => {
    expect(() => service.update('conv-1', {})).toThrow(BadRequestException);
  });

  it('updates and deletes an existing conversation', () => {
    const updated = service.update('conv-2', {
      title: 'Panduan Penulisan Dokumentasi API',
      isPinned: true,
    });
    expect(updated.title).toBe('Panduan Penulisan Dokumentasi API');
    expect(updated.isPinned).toBe(true);

    const removed = service.remove('conv-2');
    expect(removed.deleted).toBe(true);
    expect(() => service.findOne('conv-2')).toThrow(NotFoundException);
  });
});
