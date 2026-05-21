declare module 'bcryptjs' {
  export function hash(s: string | number | Buffer, salt: number | string): Promise<string>;
  export function compare(s: string | number | Buffer, hash: string): Promise<boolean>;
  const bcrypt: {
    hash: typeof hash;
    compare: typeof compare;
  };
  export default bcrypt;
}
