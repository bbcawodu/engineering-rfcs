/** Environment configuration resolved for the manifest parity CLI. */
export interface ParityEnvConfig {
  readonly baseRef: string;
  readonly prTitle: string;
  readonly prBody: string;
}

/** Environment keys consumed by `readParityEnv`. */
export interface ParityEnvInput {
  readonly RFC_PARITY_BASE?: string;
  readonly PR_TITLE?: string;
  readonly PR_BODY?: string;
}

/** Reads manifest parity CLI inputs from the supplied environment record. */
export function readParityEnv(env: ParityEnvInput = process.env): ParityEnvConfig {
  return {
    baseRef: env.RFC_PARITY_BASE ?? '',
    prTitle: env.PR_TITLE ?? '',
    prBody: env.PR_BODY ?? '',
  };
}
