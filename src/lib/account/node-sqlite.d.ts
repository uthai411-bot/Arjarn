// The bits of Node's built-in node:sqlite (Node 22.5+) the dev account store uses; the project's
// @types/node (v20) does not describe it yet.
declare module "node:sqlite" {
  type Val = string | number | bigint | null | Uint8Array;
  interface StatementSync {
    all(...params: Val[]): unknown[];
    run(...params: Val[]): { changes: number | bigint; lastInsertRowid: number | bigint };
  }
  export class DatabaseSync {
    constructor(path: string);
    prepare(sql: string): StatementSync;
    exec(sql: string): void;
    close(): void;
  }
}
