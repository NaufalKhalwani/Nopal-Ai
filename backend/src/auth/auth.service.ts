import { createHmac, timingSafeEqual } from 'node:crypto';
import {
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';

export interface AuthTokenPayload {
  sub: string;
  iat: number;
  exp: number;
}

export interface AuthTokenResponse {
  accessToken: string;
  tokenType: 'Bearer';
  expiresInSeconds: number;
  username: string;
}

const DEFAULT_TOKEN_TTL_SECONDS = 8 * 60 * 60;

function resolveTokenTtlSeconds(): number {
  const raw = process.env.AUTH_TOKEN_TTL_SECONDS?.trim();
  if (!raw) {
    return DEFAULT_TOKEN_TTL_SECONDS;
  }
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    return DEFAULT_TOKEN_TTL_SECONDS;
  }
  return parsed;
}

@Injectable()
export class AuthService {
  login(username: string, password: string): AuthTokenResponse {
    const expectedUser = process.env.AUTH_USERNAME;
    const expectedPass = process.env.AUTH_PASSWORD;
    const secret = process.env.AUTH_TOKEN_SECRET;

    if (!expectedUser || !expectedPass || !secret) {
      throw new ServiceUnavailableException(
        'Konfigurasi autentikasi server belum lengkap. Periksa AUTH_USERNAME, AUTH_PASSWORD, dan AUTH_TOKEN_SECRET di environment variable backend.',
      );
    }

    const userMatches = this.safeEquals(username.trim(), expectedUser);
    const passMatches = this.safeEquals(password, expectedPass);

    if (!userMatches || !passMatches) {
      throw new UnauthorizedException('Username atau password tidak valid.');
    }

    return this.issueToken(expectedUser, secret);
  }

  verifyToken(token: string): AuthTokenPayload {
    const secret = process.env.AUTH_TOKEN_SECRET;
    if (!secret) {
      throw new ServiceUnavailableException(
        'Konfigurasi AUTH_TOKEN_SECRET di backend belum tersedia.',
      );
    }

    const parts = token.split('.');
    if (parts.length !== 2) {
      throw new UnauthorizedException('Format token autentikasi tidak valid.');
    }

    const [encodedPayload, providedSignature] = parts;
    const expectedSignature = this.sign(encodedPayload, secret);

    if (!this.safeEquals(providedSignature, expectedSignature)) {
      throw new UnauthorizedException('Tanda tangan token tidak valid.');
    }

    let payload: AuthTokenPayload;
    try {
      const decoded = Buffer.from(encodedPayload, 'base64url').toString('utf8');
      payload = JSON.parse(decoded) as AuthTokenPayload;
    } catch {
      throw new UnauthorizedException('Payload token tidak dapat dibaca.');
    }

    const now = Math.floor(Date.now() / 1000);
    if (
      !payload ||
      typeof payload.sub !== 'string' ||
      typeof payload.exp !== 'number' ||
      payload.exp <= now
    ) {
      throw new UnauthorizedException(
        'Sesi token sudah kedaluwarsa. Silakan login kembali.',
      );
    }

    return payload;
  }

  private issueToken(username: string, secret: string): AuthTokenResponse {
    const ttlSeconds = resolveTokenTtlSeconds();
    const now = Math.floor(Date.now() / 1000);
    const payload: AuthTokenPayload = {
      sub: username,
      iat: now,
      exp: now + ttlSeconds,
    };

    const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString(
      'base64url',
    );
    const signature = this.sign(encodedPayload, secret);

    return {
      accessToken: `${encodedPayload}.${signature}`,
      tokenType: 'Bearer',
      expiresInSeconds: ttlSeconds,
      username,
    };
  }

  private sign(encodedPayload: string, secret: string): string {
    return createHmac('sha256', secret)
      .update(encodedPayload)
      .digest('base64url');
  }

  private safeEquals(a: string, b: string): boolean {
    const bufA = Buffer.from(a, 'utf8');
    const bufB = Buffer.from(b, 'utf8');
    if (bufA.length !== bufB.length) {
      return false;
    }
    return timingSafeEqual(bufA, bufB);
  }
}
