// Pruebas unitarias del modo DEBUG y configuración por entorno (historia H2.2).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadConfig } from '../../src/shared/config.ts';
import { isDebugEnabled, logger } from '../../src/shared/logger.ts';

describe('Configuración por entorno y modo DEBUG (H2.2)', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
  });

  it('emite logs DEBUG solo en desarrollo cuando DEBUG=true', () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
    process.env.NODE_ENV = 'development';
    process.env.DEBUG = 'true';

    expect(isDebugEnabled()).toBe(true);
    logger.debug('consulta de prueba');
    expect(spy).toHaveBeenCalledOnce();
    expect(spy.mock.calls[0]?.[0]).toContain('DEBUG consulta de prueba');
  });

  it('suprime logs DEBUG cuando DEBUG=false o en producción', () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {});

    process.env.NODE_ENV = 'development';
    process.env.DEBUG = 'false';
    logger.debug('no debe verse');
    expect(spy).not.toHaveBeenCalled();

    process.env.NODE_ENV = 'production';
    process.env.DEBUG = 'true';
    process.env.DATABASE_URL = 'postgres://app:app@localhost:5433/app';

    expect(isDebugEnabled()).toBe(false);
    expect(loadConfig()).toMatchObject({ isProduction: true, debug: false });

    logger.debug('tampoco en producción');
    expect(spy).not.toHaveBeenCalled();
  });
});
