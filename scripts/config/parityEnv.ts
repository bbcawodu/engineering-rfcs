/** Environment configuration resolved for the manifest parity CLI. */
export interface ParityEnvConfig {
  readonly baseRef: string;
  readonly prTitle: string;
  readonly prBody: string;
}

/** Reads manifest parity CLI inputs from the supplied environment record. */
export function readParityEnv(
  env: Readonly<Record<string, string | undefined>> = process.env,
): ParityEnvConfig {
  return {
    baseRef: env['RFC_PARITY_BASE'] ?? '',
    prTitle: env['PR_TITLE'] ?? '',
    prBody: env['PR_BODY'] ?? '',
  };
}
