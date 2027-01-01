declare const process: {
  readonly argv: readonly string[];
  readonly env: Readonly<Record<string, string | undefined>>;
  cwd(): string;
  exit(code?: number): never;
};

declare const console: {
  log(message?: string): void;
  error(message?: string): void;
};

declare module 'node:child_process' {
  export interface ExecFileSyncOptionsWithStringEncoding {
    readonly cwd?: string;
    readonly encoding: 'utf8';
  }
  export function execFileSync(
    file: string,
    args: readonly string[],
    options: ExecFileSyncOptionsWithStringEncoding,
  ): string;
}

declare module 'node:fs' {
  export interface Dirent {
    readonly name: string;
    isDirectory(): boolean;
    isFile(): boolean;
  }
  export interface ReaddirWithFileTypesOptions {
    readonly withFileTypes: true;
  }
  export function existsSync(filePath: string): boolean;
  export function readFileSync(filePath: string, encoding: 'utf8'): string;
  export function readdirSync(dirPath: string): readonly string[];
  export function readdirSync(dirPath: string, options: ReaddirWithFileTypesOptions): readonly Dirent[];
}

declare module 'node:path' {
  export const sep: string;
  export function dirname(filePath: string): string;
  export function join(...paths: readonly string[]): string;
  export function resolve(...paths: readonly string[]): string;
  export const posix: {
    dirname(filePath: string): string;
    relative(from: string, to: string): string;
  };
}

declare module 'node:url' {
  export function fileURLToPath(url: string): string;
}

declare module 'node:test' {
  export function describe(name: string, fn: () => void): void;
  export function it(name: string, fn: () => void): void;
}

declare module 'node:assert/strict' {
  export function equal<T>(actual: T, expected: T, message?: string): void;
  export function deepEqual<T>(actual: T, expected: T, message?: string): void;
  export function ok(value: unknown, message?: string): asserts value;
}
