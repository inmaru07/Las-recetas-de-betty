// Registro mínimo. `debug` solo escribe en desarrollo cuando DEBUG=true (historia H2.2).
// Equivale a #ifdef DEBUG en C: en producción no aparece ningún mensaje de depuración.

export function isDebugEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.NODE_ENV !== 'production' && env.DEBUG === 'true';
}

function stamp(): string {
  return new Date().toISOString();
}

export const logger = {
  info(message: string): void {
    console.log(`${stamp()} INFO  ${message}`);
  },
  error(message: string, error?: unknown): void {
    console.error(`${stamp()} ERROR ${message}`, error ?? '');
  },
  debug(message: string): void {
    if (isDebugEnabled()) {
      console.log(`${stamp()} DEBUG ${message}`);
    }
  },
};
