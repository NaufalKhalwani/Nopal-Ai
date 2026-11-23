import { Test, TestingModule } from '@nestjs/testing';
import { ConversationsController } from './conversations.controller';
import { ConversationsService } from './conversations.service';

describe('ConversationsController', () => {
  let controller: ConversationsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ConversationsController],
      providers: [ConversationsService],
    }).compile();

    controller = module.get<ConversationsController>(ConversationsController);
  });

  it('delegates CRUD calls to ConversationsService via DI', () => {
    const created = controller.create({
      title: 'Eksplorasi Ide Aplikasi Kampus',
      mode: 'Brainstorming',
      isPinned: true,
    });
    expect(created.title).toBe('Eksplorasi Ide Aplikasi Kampus');

    const found = controller.findOne(created.id);
    expect(found.id).toBe(created.id);

    const updated = controller.update(created.id, { isPinned: false });
    expect(updated.isPinned).toBe(false);

    const removed = controller.remove(created.id);
    expect(removed.deleted).toBe(true);
  });
});
