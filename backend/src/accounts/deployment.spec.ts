import { SessionGuard } from './accounts';

describe('same-origin deployment authentication', () => {
  const previous = process.env.SERVE_FRONTEND;
  beforeEach(() => { process.env.SERVE_FRONTEND = 'true'; });
  afterEach(() => {
    if (previous === undefined) delete process.env.SERVE_FRONTEND;
    else process.env.SERVE_FRONTEND = previous;
  });
  function request(path: string, method = 'GET') {
    const req = { path, method, headers: { origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173' } };
    const res = { setHeader: jest.fn() };
    const context = { switchToHttp: () => ({ getRequest: () => req, getResponse: () => res }) };
    return { req, res, context: context as any };
  }
  it('requires a session for private reads with the API prefix', async () => {
    const current = jest.fn().mockResolvedValue(null);
    const guard = new SessionGuard({ current } as any);
    const { context, res } = request('/api/account/journal');
    await expect(guard.canActivate(context)).rejects.toThrow('Kirjaudu sisään');
    expect(current).toHaveBeenCalled();
    expect(res.setHeader).toHaveBeenCalledWith('Cache-Control', 'no-store');
  });
  it('allows login without an existing session', async () => {
    const current = jest.fn();
    const guard = new SessionGuard({ current } as any);
    await expect(guard.canActivate(request('/api/auth/login', 'POST').context)).resolves.toBe(true);
    expect(current).not.toHaveBeenCalled();
  });
});
