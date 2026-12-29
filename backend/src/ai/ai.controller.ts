import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { AiService } from './ai.service';
import { DraftConversationDto } from './dto/draft-conversation.dto';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('draft-conversation')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  draftConversation(@Body() dto: DraftConversationDto) {
    return this.aiService.generateConversationDraft(dto);
  }
}
