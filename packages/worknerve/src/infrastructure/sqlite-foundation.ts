import * as sqlite from 'node:sqlite';

export type SQLiteInfo = Readonly<{
  version: string;
  sourceId: string;
  journalMode: 'wal';
}>;

export function openFoundationDatabase(path: string) {
  const native = sqlite as typeof sqlite & { Database?: typeof sqlite.DatabaseSync };
  const Database = native.Database ?? native.DatabaseSync;
  const database = new Database(path, {
    allowExtension: false,
    enableDoubleQuotedStringLiterals: false,
    enableForeignKeyConstraints: true
  });
  try {
    const row = database.prepare('SELECT sqlite_version() AS version, sqlite_source_id() AS sourceId').get();
    const mode = database.prepare('PRAGMA journal_mode=WAL').get()?.journal_mode;
    if (typeof row?.version !== 'string' || typeof row.sourceId !== 'string' || mode !== 'wal') {
      throw new Error('SQLite foundation requires a WAL-backed database');
    }
    const info: SQLiteInfo = { version: row.version, sourceId: row.sourceId, journalMode: mode };
    return { info, close: () => database.close() };
  } catch (error) {
    database.close();
    throw error;
  }
}
