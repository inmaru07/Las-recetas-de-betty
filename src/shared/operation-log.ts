// Historia H5.2 · Log de operaciones y respaldos JSON con descriptores de archivo (Unidad 3).
import { mkdir, open, type FileHandle } from 'node:fs/promises';
import path from 'node:path';
import { logger } from './logger.ts';

export type OperationEntry = {
  action: string;
  entity: string;
  id?: number;
  detail?: string;
};

export type OperationLog = {
  readonly fd: number;
  write(entry: OperationEntry): Promise<void>;
  close(): Promise<void>;
};

export async function openOperationLog(logPath: string): Promise<OperationLog> {
  await mkdir(path.dirname(logPath), { recursive: true });
  const handle: FileHandle = await open(logPath, 'a');
  let closed = false;

  logger.debug(`Log de operaciones abierto en ${logPath} (fd=${handle.fd})`);

  return {
    get fd(): number {
      return handle.fd;
    },

    async write(entry: OperationEntry): Promise<void> {
      if (closed) {
        throw new Error('El descriptor del log de operaciones ya fue cerrado');
      }
      const line = `${JSON.stringify({ timestamp: new Date().toISOString(), ...entry })}\n`;
      await handle.write(line, null, 'utf8');
    },

    async close(): Promise<void> {
      if (closed) return;
      closed = true;
      await handle.close();
      logger.debug(`Descriptor fd=${handle.fd} del log de operaciones cerrado.`);
    },
  };
}

export async function writeJsonBackup(backupPath: string, data: unknown): Promise<number> {
  await mkdir(path.dirname(backupPath), { recursive: true });
  const handle = await open(backupPath, 'w');
  try {
    const content = `${JSON.stringify(data, null, 2)}\n`;
    const result = await handle.write(content, null, 'utf8');
    return result.bytesWritten;
  } finally {
    await handle.close();
  }
}
