declare module 'pg' {
  export class Pool {
    constructor(opts?: any);
    query(text: string, params?: any[]): Promise<{ rows: any[]; rowCount: number }>; 
    connect(): Promise<any>;
    end(): Promise<void>;
  }
  export { Pool };
}
