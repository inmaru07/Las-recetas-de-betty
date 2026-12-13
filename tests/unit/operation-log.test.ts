// Pruebas unitarias del log de operaciones y respaldos JSON con descriptores (historia H5.2).
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { openOperationLog, writeJsonBackup } from '../../src/shared/operation-log.ts';

describe('OperationLog con descriptor de archivo (H5.2)', () => {
  const tempDirs: string[] = [];

  afterEach(async () => {
    while (tempDirs.length > 0) {
      const dir = tempDirs.pop()!;
      await rm(dir, { recursive: true, force: true });
    }
  });

  it('abre un descriptor numérico válido, escribe líneas JSONL y se cierra limpiamente', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'betty-oplog-'));
    tempDirs.push(dir);
    const logPath = path.join(dir, 'nested', 'operaciones.log');

    const log = await openOperationLog(logPath);
    expect(Number.isInteger(log.fd)).toBe(true);
    expect(log.fd).toBeGreaterThanOrEqual(0);

    await log.write({ action: 'create', entity: 'recipes', id: 1 });
    await log.write({ action: 'delete', entity: 'recipes', id: 1 });
    await log.close();
    await log.close(); // idempotente

    await expect(log.write({ action: 'after_close', entity: 'recipes' })).rejects.toThrow();

    const content = await readFile(logPath, 'utf8');
    const lines = content.trim().split('\n').map((line) => JSON.parse(line) as { action: string; id?: number });
    expect(lines).toHaveLength(2);
    expect(lines[0]).toMatchObject({ action: 'create', id: 1 });
    expect(lines[1]).toMatchObject({ action: 'delete', id: 1 });
  });

  it('genera respaldos JSON usando descriptor de archivo', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'betty-backup-'));
    tempDirs.push(dir);
    const backupPath = path.join(dir, 'recipes-backup.json');

    const bytes = await writeJsonBackup(backupPath, [{ id: 1, title: 'Brownies' }]);
    expect(bytes).toBeGreaterThan(0);

    const parsed = JSON.parse(await readFile(backupPath, 'utf8')) as { id: number; title: string }[];
    expect(parsed).toEqual([{ id: 1, title: 'Brownies' }]);
  });
});
