import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { UpdateConversationDto } from './dto/update-conversation.dto';
import {
  AssistantMode,
  Conversation,
  ConversationMessage,
} from './entities/conversation.entity';

@Injectable()
export class ConversationsService {
  // shortcut: in-memory array resets on server restart, replace with database repository when persistence is added
  private nextId = 3;
  private nextMsgId = 100;

  private conversations: Conversation[] = [
    {
      id: 'conv-1',
      title: 'Arsitektur REST API dengan NestJS MVC',
      mode: 'Coding',
      isPinned: true,
      messageCount: 2,
      messages: [
        {
          id: 'msg-1',
          role: 'user',
          content: 'Bagaimana pembagian tanggung jawab Controller, Service, dan DTO di NestJS?',
          createdAt: '2026-11-23T08:00:00.000Z',
        },
        {
          id: 'msg-2',
          role: 'assistant',
          content:
            'Pada arsitektur MVC di NestJS:\n\n1. Controller: Menerima HTTP request (GET, POST, PATCH, DELETE), mengambil parameter/body, dan mendelegasikan proses ke Service.\n2. DTO + ValidationPipe: Memvalidasi struktur dan tipe data input sebelum masuk ke logika bisnis.\n3. Service: Menyimpan logika bisnis, manipulasi data, serta melempar HTTP exception (seperti NotFoundException atau ConflictException) bila terjadi kesalahan.',
          createdAt: '2026-11-23T08:00:01.000Z',
        },
      ],
      createdAt: '2026-11-23T08:00:00.000Z',
      updatedAt: '2026-11-23T08:00:01.000Z',
    },
    {
      id: 'conv-2',
      title: 'Strategi Menyusun Laporan & Dokumentasi Proyek',
      mode: 'Penulisan',
      isPinned: false,
      messageCount: 2,
      messages: [
        {
          id: 'msg-3',
          role: 'user',
          content: 'Apa saja bagian penting dalam README proyek fullstack agar mudah dipahami?',
          createdAt: '2026-11-23T09:15:00.000Z',
        },
        {
          id: 'msg-4',
          role: 'assistant',
          content:
            'README proyek fullstack sebaiknya mencakup empat bagian inti:\n\n1. Ringkasan singkat fungsi aplikasi dan masalah yang diselesaikan.\n2. Arsitektur direktori (pemisahan folder backend dan frontend).\n3. Daftar endpoint REST API beserta contoh payload request/response.\n4. Langkah instalasi dan perintah menjalankan server pengembangan.',
          createdAt: '2026-11-23T09:15:01.000Z',
        },
      ],
      createdAt: '2026-11-23T09:15:00.000Z',
      updatedAt: '2026-11-23T09:15:01.000Z',
    },
  ];

  create(createConversationDto: CreateConversationDto): Conversation {
    const normalizedTitle = createConversationDto.title.trim();
    this.ensureUniqueTitle(normalizedTitle);

    const now = createConversationDto.createdAt ?? new Date().toISOString();
    const mode: AssistantMode =
      createConversationDto.mode ??
      this.detectMode(createConversationDto.prompt ?? normalizedTitle);

    const messages: ConversationMessage[] = [];
    if (createConversationDto.prompt) {
      messages.push(...this.buildExchange(createConversationDto.prompt.trim(), mode));
    }

    const conversation: Conversation = {
      id: `conv-${this.nextId++}`,
      title: normalizedTitle,
      mode,
      isPinned: createConversationDto.isPinned ?? false,
      messageCount: messages.length,
      messages,
      createdAt: now,
      updatedAt: now,
    };

    this.conversations.unshift(conversation);
    return conversation;
  }

  findAll(): Conversation[] {
    return [...this.conversations].sort((a, b) => {
      if (a.isPinned !== b.isPinned) {
        return a.isPinned ? -1 : 1;
      }
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  }

  findOne(id: string): Conversation {
    const conversation = this.conversations.find((item) => item.id === id);
    if (!conversation) {
      throw new NotFoundException(`Percakapan dengan ID "${id}" tidak ditemukan`);
    }
    return conversation;
  }

  update(id: string, updateConversationDto: UpdateConversationDto): Conversation {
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

    const conversation = this.findOne(id);

    if (updateConversationDto.title !== undefined) {
      const normalizedTitle = updateConversationDto.title.trim();
      this.ensureUniqueTitle(normalizedTitle, id);
      conversation.title = normalizedTitle;
    }

    if (updateConversationDto.mode !== undefined) {
      conversation.mode = updateConversationDto.mode;
    }

    if (updateConversationDto.isPinned !== undefined) {
      conversation.isPinned = updateConversationDto.isPinned;
    }

    if (updateConversationDto.prompt !== undefined) {
      const prompt = updateConversationDto.prompt.trim();
      if (
        conversation.messages.length === 0 &&
        updateConversationDto.title === undefined &&
        conversation.title.toLowerCase().startsWith('percakapan baru')
      ) {
        const autoTitle = prompt.length > 38 ? `${prompt.slice(0, 38)}…` : prompt;
        const isDuplicate = this.conversations.some(
          (item) =>
            item.id !== id && item.title.toLowerCase() === autoTitle.toLowerCase(),
        );
        if (!isDuplicate) {
          conversation.title = autoTitle;
        }
      }

      if (updateConversationDto.mode === undefined && conversation.mode === 'General') {
        conversation.mode = this.detectMode(prompt);
      }

      const exchange = this.buildExchange(prompt, conversation.mode);
      conversation.messages = [...conversation.messages, ...exchange];
      conversation.messageCount = conversation.messages.length;
    }

    conversation.updatedAt = new Date().toISOString();
    return conversation;
  }

  remove(id: string): { deleted: boolean; id: string; title: string } {
    const index = this.conversations.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new NotFoundException(`Percakapan dengan ID "${id}" tidak ditemukan`);
    }

    const [removed] = this.conversations.splice(index, 1);
    return {
      deleted: true,
      id: removed.id,
      title: removed.title,
    };
  }

  private ensureUniqueTitle(title: string, ignoreId?: string): void {
    const duplicate = this.conversations.find(
      (item) =>
        item.id !== ignoreId && item.title.toLowerCase() === title.toLowerCase(),
    );
    if (duplicate) {
      throw new ConflictException(`Percakapan dengan judul "${title}" sudah ada`);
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
  ): ConversationMessage[] {
    const now = new Date().toISOString();
    const userMessage: ConversationMessage = {
      id: `msg-${this.nextMsgId++}`,
      role: 'user',
      content: prompt,
      createdAt: now,
    };
    const assistantMessage: ConversationMessage = {
      id: `msg-${this.nextMsgId++}`,
      role: 'assistant',
      content: this.generateAssistantReply(prompt, mode),
      createdAt: new Date().toISOString(),
    };
    return [userMessage, assistantMessage];
  }

  private generateAssistantReply(question: string, mode: AssistantMode): string {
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
