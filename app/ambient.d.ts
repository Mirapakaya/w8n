declare module 'compression' {
  import type { RequestHandler } from 'express';
  function compression(options?: Record<string, unknown>): RequestHandler;
  export default compression;
}

declare module 'hpp' {
  import type { RequestHandler } from 'express';
  function hpp(options?: Record<string, unknown>): RequestHandler;
  export default hpp;
}

declare module 'node:sqlite' {
  export interface StatementResult {
    changes: number | bigint;
    lastInsertRowid: number | bigint;
  }

  export class StatementSync {
    run(...params: unknown[]): StatementResult;
    get(...params: unknown[]): Record<string, unknown> | undefined;
    all(...params: unknown[]): Record<string, unknown>[];
  }

  export class DatabaseSync {
    constructor(location: string, options?: { open?: boolean; readOnly?: boolean });
    exec(sql: string): void;
    prepare(sql: string): StatementSync;
    close(): void;
  }
}
