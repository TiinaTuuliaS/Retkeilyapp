import { BadRequestException, Body, Controller, Delete, ForbiddenException, Get, HttpException, Injectable, Param, ParseUUIDPipe, Post, Req } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { randomUUID } from 'node:crypto';

export function privacyInput(value: unknown) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new BadRequestException('Tarkista lomake.');
  const b = value as Record<string, unknown>;
  if (Object.keys(b).some(k => !['email', 'message'].includes(k)) ||
      typeof b.email !== 'string' || b.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email.trim()) ||
      typeof b.message !== 'string' || !b.message.trim() || b.message.length > 4000) {
    throw new BadRequestException('Anna vastaussähköposti ja viesti (1–4000 merkkiä).');
  }
  return { email: b.email.trim(), message: b.message.trim() };
}

@Injectable()
export class PrivacyService {
  constructor(private db: DataSource) {}
  private attempts = new Map<string, { count: number; until: number }>();
  async submit(value: unknown, ip: string) {
    const now = Date.now();
    for (const [key, entry] of this.attempts) if (entry.until <= now) this.attempts.delete(key);
    const entry = this.attempts.get(ip) || { count: 0, until: now + 3600000 };
    if (entry.count >= 5 || (!this.attempts.has(ip) && this.attempts.size >= 10000)) {
      throw new HttpException('Liian monta yhteydenottoa. Yritä myöhemmin uudelleen.', 429);
    }
    entry.count++; this.attempts.set(ip, entry);
    const input = privacyInput(value), id = randomUUID();
    await this.db.query('INSERT INTO public.privacy_requests(id,email,message) VALUES($1,$2,$3)', [id, input.email, input.message]);
    return { id };
  }
  private admin(user: { role?: string } | undefined) {
    if (user?.role !== 'admin') throw new ForbiddenException('Vain ylläpitäjälle.');
  }
  list(user: { role?: string } | undefined) {
    this.admin(user);
    return this.db.query('SELECT id,email,message,created_at AS "createdAt" FROM public.privacy_requests ORDER BY created_at LIMIT 100');
  }
  async remove(user: { role?: string } | undefined, id: string) {
    this.admin(user);
    await this.db.query('DELETE FROM public.privacy_requests WHERE id=$1', [id]);
    return { ok: true };
  }
}

@Controller('privacy')
export class PrivacyController {
  constructor(private privacy: PrivacyService) {}
  @Post('requests') submit(@Body() body: unknown, @Req() req: any) {
    return this.privacy.submit(body, req.ip || 'unknown');
  }
}

@Controller('account/privacy-requests')
export class PrivacyInboxController {
  constructor(private privacy: PrivacyService) {}
  @Get() list(@Req() req: any) { return this.privacy.list(req.account); }
  @Delete(':id') remove(@Req() req: any, @Param('id', ParseUUIDPipe) id: string) {
    return this.privacy.remove(req.account, id);
  }
}
