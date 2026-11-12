import { AppController } from './app.controller';
import { DataSource } from 'typeorm';

describe('deployment health', () => {
  it('checks the database before reporting readiness', async () => {
    const query = jest.fn().mockResolvedValue([{ value: 1 }]);
    const controller = new AppController({ query } as unknown as DataSource);
    await expect(controller.health()).resolves.toEqual({ status: 'ok' });
    expect(query).toHaveBeenCalledWith('SELECT 1');
  });
  it('does not report readiness when the database is unavailable', async () => {
    const query = jest.fn().mockRejectedValue(new Error('database unavailable'));
    const controller = new AppController({ query } as unknown as DataSource);
    await expect(controller.health()).rejects.toThrow('database unavailable');
  });
});
