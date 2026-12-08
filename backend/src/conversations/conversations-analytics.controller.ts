import { BadRequestException, Controller, Get, Query } from '@nestjs/common';
import { ConversationsService } from './conversations.service';
import { ASSISTANT_MODES, AssistantMode } from './entities/conversation.entity';

@Controller('conversations')
export class ConversationsAnalyticsController {
  constructor(private readonly conversationsService: ConversationsService) {}

  @Get('stats')
  getStats() {
    return this.conversationsService.getStats();
  }

  @Get('search')
  search(
    @Query('mode') mode?: string,
    @Query('pinned') pinned?: string,
    @Query('q') query?: string,
  ) {
    let parsedMode: AssistantMode | undefined;
    if (mode !== undefined && mode !== '') {
      if (!ASSISTANT_MODES.includes(mode as AssistantMode)) {
        throw new BadRequestException(
          `Parameter mode harus salah satu dari: ${ASSISTANT_MODES.join(', ')}`,
        );
      }
      parsedMode = mode as AssistantMode;
    }

    let parsedPinned: boolean | undefined;
    if (pinned !== undefined && pinned !== '') {
      if (pinned !== 'true' && pinned !== 'false') {
        throw new BadRequestException(
          'Parameter pinned harus bernilai "true" atau "false"',
        );
      }
      parsedPinned = pinned === 'true';
    }

    const trimmedQuery = query?.trim();
    if (trimmedQuery && trimmedQuery.length > 100) {
      throw new BadRequestException('Parameter q maksimal 100 karakter');
    }

    return this.conversationsService.search({
      mode: parsedMode,
      isPinned: parsedPinned,
      query: trimmedQuery || undefined,
    });
  }
}
