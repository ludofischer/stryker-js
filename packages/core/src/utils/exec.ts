import type { SpawnOptions, SpawnSyncOptions } from 'child_process';

import {
  x,
  xSync,
  type Options,
  type Result,
  type SyncOptions,
  type SyncResult,
} from 'tinyexec';

export type ExecCommandOptions = Partial<
  Omit<Options, 'nodeOptions'> & SpawnOptions
>;
export type ExecCommandSyncOptions = Partial<
  Omit<SyncOptions, 'nodeOptions'> & SpawnSyncOptions
>;

function toShellCommand(command: string) {
  const file = process.platform === 'win32' ? 'cmd.exe' : 'sh';
  const args =
    process.platform === 'win32'
      ? ['/d', '/s', '/c', command]
      : ['-c', command];
  return { file, args };
}

/**
 * Runs a shell command, similar to `execaCommand` from the `execa` package.
 */
export function execCommand(
  command: string,
  options: ExecCommandOptions = {},
): Result {
  const {
    timeout,
    throwOnError,
    nodePath,
    signal,
    persist,
    stdin,
    ...nodeOptions
  } = options;
  const { file, args } = toShellCommand(command);
  return x(file, args, {
    timeout,
    throwOnError: throwOnError ?? true,
    nodePath,
    signal,
    persist,
    stdin,
    nodeOptions,
  });
}

/**
 * Runs a shell command synchronously, similar to `execaCommandSync` from the `execa` package.
 */
export function execCommandSync(
  command: string,
  options: ExecCommandSyncOptions = {},
): SyncResult {
  const { timeout, throwOnError, nodePath, ...nodeOptions } = options;
  const { file, args } = toShellCommand(command);
  return xSync(file, args, {
    timeout,
    throwOnError: throwOnError ?? true,
    nodePath,
    nodeOptions,
  });
}
