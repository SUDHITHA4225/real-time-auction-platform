declare module 'pg' {
  export interface QueryResult<RowType = unknown> {
    rows: RowType[];
    rowCount: number;
  }

  export interface PoolClient {
    query<RowType = unknown>(text: string, params?: unknown[]): Promise<QueryResult<RowType>>;
    release(): void;
  }

  export class Pool {
    constructor(opts?: Record<string, unknown>);
    query<RowType = unknown>(text: string, params?: unknown[]): Promise<QueryResult<RowType>>;
    connect(): Promise<PoolClient>;
    end(): Promise<void>;
  }

  export { Pool, PoolClient, QueryResult };
}
