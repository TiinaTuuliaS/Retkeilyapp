import { Controller, Get } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Controller()
export class AppController {
  constructor(private readonly database: DataSource) {}

  @Get('health')
  async health() {
    await this.database.query('SELECT 1');
    return { status: 'ok' };
  }
}
