import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { UpdateConversationDto } from './dto/update-conversation.dto';
import {
  ASSISTANT_MODES,
  AssistantMode,
  Conversation,
} from './entities/conversation.entity';

type ConversationWithMessages = Prisma.ConversationGetPayload<{
  include: { messages: true };
}>;

export interface ConversationStats {
  totalConversations: number;
  pinnedConversations: number;
  totalMessages: number;
  byMode: Record<AssistantMode, { conversations: number; messages: number }>;
}

export interface ConversationSearchFilter {
  mode?: AssistantMode;
  isPinned?: boolean;
  query?: string;
}

@Injectable()
export class ConversationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    createConversationDto: CreateConversationDto,
  ): Promise<Conversation> {
    const normalizedTitle = createConversationDto.title.trim();
    await this.ensureUniqueTitle(normalizedTitle);

    const createdAt = createConversationDto.createdAt
      ? new Date(createConversationDto.createdAt)
      : new Date();
    const mode: AssistantMode =
      createConversationDto.mode ??
      this.detectMode(createConversationDto.prompt ?? normalizedTitle);

    const exchange = createConversationDto.prompt
      ? this.buildExchange(createConversationDto.prompt.trim(), mode, createdAt)
      : [];

    const record = await this.prisma.conversation.create({
      data: {
        title: normalizedTitle,
        mode,
        isPinned: createConversationDto.isPinned ?? false,
        messageCount: exchange.length,
        createdAt,
        updatedAt:
          exchange.length > 0 ? exchange[exchange.length - 1].createdAt : createdAt,
        messages: exchange.length > 0 ? { create: exchange } : undefined,
      },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    return this.toConversation(record);
  }

  async findAll(): Promise<Conversation[]> {
    const records = await this.prisma.conversation.findMany({
      orderBy: [{ isPinned: 'desc' }, { updatedAt: 'desc' }],
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    return records.map((record) => this.toConversation(record));
  }

  async findOne(id: string): Promise<Conversation> {
    const record = await this.prisma.conversation.findUnique({
      where: { id },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!record) {
      throw new NotFoundException(`Percakapan dengan ID "${id}" tidak ditemukan`);
    }

    return this.toConversation(record);
  }

  async update(
    id: string,
    updateConversationDto: UpdateConversationDto,
  ): Promise<Conversation> {
    const hasFields =
      updateConversationDto.title !== undefined ||
      updateConversationDto.mode !== undefined ||
      updateConversationDto.isPinned !== undefined ||
      updateConversationDto.prompt !== undefined;

    if (!hasFields) {
      throw new BadRequestException(
        'Minimal satu field (title, mode, isPinned, atau prompt) harus dikirim untuk pembaruan',
      );
    }

    const existing = await this.findOne(id);
    const data: Prisma.ConversationUpdateInput = {};

    let nextMode: AssistantMode = existing.mode;

    if (updateConversationDto.title !== undefined) {
      const normalizedTitle = updateConversationDto.title.trim();
      await this.ensureUniqueTitle(normalizedTitle, id);
      data.title = normalizedTitle;
    }

    if (updateConversationDto.mode !== undefined) {
      nextMode = updateConversationDto.mode;
      data.mode = nextMode;
    }

    if (updateConversationDto.isPinned !== undefined) {
      data.isPinned = updateConversationDto.isPinned;
    }

    if (updateConversationDto.prompt !== undefined) {
      const prompt = updateConversationDto.prompt.trim();

      if (
        existing.messages.length === 0 &&
        updateConversationDto.title === undefined &&
        existing.title.toLowerCase().startsWith('percakapan baru')
      ) {
        const autoTitle =
          prompt.length > 38 ? `${prompt.slice(0, 38)}…` : prompt;
        const duplicate = await this.prisma.conversation.findFirst({
          where: {
            id: { not: id },
            title: { equals: autoTitle, mode: 'insensitive' },
          },
          select: { id: true },
        });
        if (!duplicate) {
          data.title = autoTitle;
        }
      }

      if (
        updateConversationDto.mode === undefined &&
        nextMode === 'General'
      ) {
        nextMode = this.detectMode(prompt);
        data.mode = nextMode;
      }

      const exchange = this.buildExchange(prompt, nextMode, new Date());
      data.messages = { create: exchange };
      data.messageCount = existing.messages.length + exchange.length;
    }

    const updated = await this.prisma.conversation.update({
      where: { id },
      data,
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    return this.toConversation(updated);
  }

  async remove(
    id: string,
  ): Promise<{ deleted: boolean; id: string; title: string }> {
    const existing = await this.prisma.conversation.findUnique({
      where: { id },
      select: { id: true, title: true },
    });

    if (!existing) {
      throw new NotFoundException(`Percakapan dengan ID "${id}" tidak ditemukan`);
    }

    await this.prisma.conversation.delete({ where: { id } });

    return {
      deleted: true,
      id: existing.id,
      title: existing.title,
    };
  }

  async getStats(): Promise<ConversationStats> {
    const [totalConversations, pinnedConversations, totalMessages, grouped] =
      await Promise.all([
        this.prisma.conversation.count(),
        this.prisma.conversation.count({ where: { isPinned: true } }),
        this.prisma.message.count(),
        this.prisma.conversation.groupBy({
          by: ['mode'],
          _count: { _all: true },
          _sum: { messageCount: true },
        }),
      ]);

    const byMode = Object.fromEntries(
      ASSISTANT_MODES.map((mode) => [mode, { conversations: 0, messages: 0 }]),
    ) as Record<AssistantMode, { conversations: number; messages: number }>;

    for (const row of grouped) {
      byMode[row.mode] = {
        conversations: row._count._all,
        messages: row._sum.messageCount ?? 0,
      };
    }

    return {
      totalConversations,
      pinnedConversations,
      totalMessages,
      byMode,
    };
  }

  async search(filter: ConversationSearchFilter): Promise<Conversation[]> {
    const where: Prisma.ConversationWhereInput = {};

    if (filter.mode !== undefined) {
      where.mode = filter.mode;
    }

    if (filter.isPinned !== undefined) {
      where.isPinned = filter.isPinned;
    }

    if (filter.query) {
      where.title = {
        contains: filter.query,
        mode: 'insensitive',
      };
    }

    const records = await this.prisma.conversation.findMany({
      where,
      orderBy: [{ isPinned: 'desc' }, { updatedAt: 'desc' }],
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    return records.map((record) => this.toConversation(record));
  }

  private toConversation(record: ConversationWithMessages): Conversation {
    return {
      id: record.id,
      title: record.title,
      mode: record.mode,
      isPinned: record.isPinned,
      messageCount: record.messageCount,
      messages: record.messages.map((msg) => ({
        id: msg.id,
        role: msg.role,
        content: msg.content,
        createdAt: msg.createdAt.toISOString(),
      })),
      createdAt: record.createdAt.toISOString(),
      updatedAt: record.updatedAt.toISOString(),
    };
  }

  private async ensureUniqueTitle(
    title: string,
    ignoreId?: string,
  ): Promise<void> {
    const duplicate = await this.prisma.conversation.findFirst({
      where: {
        title: { equals: title, mode: 'insensitive' },
        ...(ignoreId ? { id: { not: ignoreId } } : {}),
      },
      select: { id: true },
    });

    if (duplicate) {
      throw new ConflictException(
        `Percakapan dengan judul "${title}" sudah ada`,
      );
    }
  }

  private detectMode(text: string): AssistantMode {
    const lower = text.toLowerCase();
    if (
      lower.includes('kode') ||
      lower.includes('coding') ||
      lower.includes('bug') ||
      lower.includes('error') ||
      lower.includes('api') ||
      lower.includes('react') ||
      lower.includes('nestjs')
    ) {
      return 'Coding';
    }
    if (
      lower.includes('kuliah') ||
      lower.includes('materi') ||
      lower.includes('konsep') ||
      lower.includes('ujian') ||
      lower.includes('belajar')
    ) {
      return 'Akademik';
    }
    if (
      lower.includes('tulis') ||
      lower.includes('laporan') ||
      lower.includes('esai') ||
      lower.includes('artikel') ||
      lower.includes('readme')
    ) {
      return 'Penulisan';
    }
    if (
      lower.includes('ide') ||
      lower.includes('brainstorm') ||
      lower.includes('strategi') ||
      lower.includes('rencana')
    ) {
      return 'Brainstorming';
    }
    return 'General';
  }

  private buildExchange(
    prompt: string,
    mode: AssistantMode,
    baseTime: Date,
  ): Array<{ role: 'user' | 'assistant'; content: string; createdAt: Date }> {
    const userTime = new Date(baseTime.getTime());
    const assistantTime = new Date(baseTime.getTime() + 1);

    return [
      {
        role: 'user',
        content: prompt,
        createdAt: userTime,
      },
      {
        role: 'assistant',
        content: this.generateAssistantReply(prompt, mode),
        createdAt: assistantTime,
      },
    ];
  }

  private generateAssistantReply(
    question: string,
    mode: AssistantMode,
  ): string {
    if (mode === 'Coding') {
      return `[Mode: Coding] Berikut pendekatan teknis untuk "${question}":\n\n1. Identifikasi kontrak input, output, dan batas validasi data.\n2. Pisahkan lapisan transport (Controller/UI) dari logika bisnis (Service).\n3. Tangani skenario gagal dengan pesan error yang spesifik.\n4. Verifikasi perubahan menggunakan unit test atau REST Client sebelum rilis.`;
    }

    if (mode === 'Akademik') {
      return `[Mode: Akademik] Ringkasan terstruktur untuk "${question}":\n\n1. Definisi Inti: Pahami prinsip dasar dan tujuan utama dari konsep tersebut.\n2. Cara Kerja: Urutkan alur proses dari input hingga hasil akhir.\n3. Contoh Penerapan: Hubungkan teori dengan studi kasus nyata pada proyek.\n4. Evaluasi: Uji pemahaman dengan menjawab pertanyaan mengapa pendekatan ini dipilih dibanding alternatifnya.`;
    }

    if (mode === 'Penulisan') {
      return `[Mode: Penulisan] Kerangka penulisan untuk "${question}":\n\n1. Pembuka: Langsung nyatakan masalah utama dan tujuan dokumen di paragraf pertama.\n2. Isi Utama: Susun poin per bagian menggunakan subjudul yang spesifik dan kalimat aktif.\n3. Bukti & Contoh: Sertakan data, cuplikan kode, atau langkah konkret.\n4. Penutup: Akhiri dengan kesimpulan praktis atau langkah tindak lanjut.`;
    }

    if (mode === 'Brainstorming') {
      return `[Mode: Brainstorming] Eksplorasi ide dan langkah eksekusi untuk "${question}":\n\n1. Masalah Utama: Rumuskan satu masalah paling mendesak yang ingin diselesaikan pengguna.\n2. Solusi Inti (MVP): Pilih fitur terkecil yang langsung memberi nilai tanpa kompleksitas berlebih.\n3. Diferensiasi: Tentukan satu keunggulan dibanding solusi yang sudah ada.\n4. Langkah Pertama: Buat prototipe yang bisa diuji dalam 1-2 hari.`;
    }

    return `[Mode: General] Pembahasan untuk "${question}":\n\n1. Petakan konteks dan sasaran akhir yang ingin dicapai.\n2. Pecah pekerjaan menjadi langkah-langkah kecil yang terukur.\n3. Pilih mode spesifik (Coding, Akademik, Penulisan, atau Brainstorming) di panel percakapan jika ingin panduan yang lebih terfokus.`;
  }
}
