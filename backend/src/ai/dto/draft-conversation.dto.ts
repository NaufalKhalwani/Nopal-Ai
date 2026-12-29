import {
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import {
  ASSISTANT_MODES,
  AssistantMode,
} from '../../conversations/entities/conversation.entity';

export class DraftConversationDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(5, { message: 'Teks minimal 5 karakter sebelum dikirim ke AI.' })
  @MaxLength(1000, {
    message: 'Teks maksimal 1000 karakter untuk mencegah penyalahgunaan token.',
  })
  rawText: string;

  @IsOptional()
  @IsString()
  @IsIn(ASSISTANT_MODES, {
    message: `preferredMode harus salah satu dari: ${ASSISTANT_MODES.join(', ')}`,
  })
  preferredMode?: AssistantMode;
}
