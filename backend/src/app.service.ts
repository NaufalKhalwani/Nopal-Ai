import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getStatus() {
    return {
      name: 'Nopal-AI Backend API',
      status: 'ok',
      resources: ['/conversations'],
    };
  }
}
