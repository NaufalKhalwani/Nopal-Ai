import { Module } from '@nestjs/common';
import { AiModule } from '../ai/ai.module';
import { ConversationsService } from './conversations.service';
import { ConversationsController } from './conversations.controller';
import { ConversationsAnalyticsController } from './conversations-analytics.controller';

@Module({
  imports: [AiModule],
  // Daftarkan controller statis (/stats, /search) sebelum controller parameter (:id)
  controllers: [ConversationsAnalyticsController, ConversationsController],
  providers: [ConversationsService],
})
export class ConversationsModule {}
