import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from './auth.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{
      headers: Record<string, string | string[] | undefined>;
      user?: { username: string };
    }>();

    const rawHeader = request.headers['authorization'];
    const header = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader;

    if (!header || !header.startsWith('Bearer ')) {
      throw new UnauthorizedException(
        'Autentikasi diperlukan. Sertakan header Authorization: Bearer <token>.',
      );
    }

    const token = header.slice('Bearer '.length).trim();
    if (!token) {
      throw new UnauthorizedException('Token autentikasi tidak boleh kosong.');
    }

    const payload = this.authService.verifyToken(token);
    request.user = { username: payload.sub };
    return true;
  }
}
