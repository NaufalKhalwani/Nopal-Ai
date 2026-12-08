import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.conversation.upsert({
    where: { id: 'conv-1' },
    update: {},
    create: {
      id: 'conv-1',
      title: 'Arsitektur REST API dengan NestJS MVC',
      mode: 'Coding',
      isPinned: true,
      messageCount: 2,
      createdAt: new Date('2026-11-23T08:00:00.000Z'),
      updatedAt: new Date('2026-11-23T08:00:01.000Z'),
      messages: {
        create: [
          {
            id: 'msg-1',
            role: 'user',
            content:
              'Bagaimana pembagian tanggung jawab Controller, Service, dan DTO di NestJS?',
            createdAt: new Date('2026-11-23T08:00:00.000Z'),
          },
          {
            id: 'msg-2',
            role: 'assistant',
            content:
              'Pada arsitektur MVC di NestJS:\n\n1. Controller: Menerima HTTP request (GET, POST, PATCH, DELETE), mengambil parameter/body, dan mendelegasikan proses ke Service.\n2. DTO + ValidationPipe: Memvalidasi struktur dan tipe data input sebelum masuk ke logika bisnis.\n3. Service: Menyimpan logika bisnis, manipulasi data, serta melempar HTTP exception (seperti NotFoundException atau ConflictException) bila terjadi kesalahan.',
            createdAt: new Date('2026-11-23T08:00:01.000Z'),
          },
        ],
      },
    },
  });

  await prisma.conversation.upsert({
    where: { id: 'conv-2' },
    update: {},
    create: {
      id: 'conv-2',
      title: 'Strategi Menyusun Laporan & Dokumentasi Proyek',
      mode: 'Penulisan',
      isPinned: false,
      messageCount: 2,
      createdAt: new Date('2026-11-23T09:15:00.000Z'),
      updatedAt: new Date('2026-11-23T09:15:01.000Z'),
      messages: {
        create: [
          {
            id: 'msg-3',
            role: 'user',
            content:
              'Apa saja bagian penting dalam README proyek fullstack agar mudah dipahami?',
            createdAt: new Date('2026-11-23T09:15:00.000Z'),
          },
          {
            id: 'msg-4',
            role: 'assistant',
            content:
              'README proyek fullstack sebaiknya mencakup empat bagian inti:\n\n1. Ringkasan singkat fungsi aplikasi dan masalah yang diselesaikan.\n2. Arsitektur direktori (pemisahan folder backend dan frontend).\n3. Daftar endpoint REST API beserta contoh payload request/response.\n4. Langkah instalasi dan perintah menjalankan server pengembangan.',
            createdAt: new Date('2026-11-23T09:15:01.000Z'),
          },
        ],
      },
    },
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
