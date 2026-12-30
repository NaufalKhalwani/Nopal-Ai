import {
  IsBoolean,
  IsDateString,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import {
  ASSISTANT_MODES,
  AssistantMode,
} from '../entities/conversation.entity';

export class CreateConversationDto {
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  title: string;

  @IsOptional()
  @IsString()
  @IsIn(ASSISTANT_MODES)
  mode?: AssistantMode;

  @IsOptional()
  @IsBoolean()
  isPinned?: boolean;

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(4000)
  prompt?: string;

  @IsOptional()
  @IsDateString()
  createdAt?: string;
}
