import { Injector } from 'typed-inject';
import { resolveFromCwd } from '@stryker-mutator/util';

import { coreTokens } from '../di/index.js';
import { execCommand, execCommandSync } from '../utils/exec.js';

import * as initializerTokens from './initializer-tokens.js';
import { NpmClient } from './npm-client.js';
import { StrykerConfigWriter } from './stryker-config-writer.js';
import { StrykerInitializer } from './stryker-initializer.js';
import { StrykerInquirer } from './stryker-inquirer.js';
import { createInitializers } from './custom-initializers/index.js';
import { GitignoreWriter } from './gitignore-writer.js';
import { createNpmRegistryClient, getRegistry } from './npm-registry.js';
import { provideLogging, provideLoggingBackend } from '../logging/index.js';

export async function initializerFactory(
  injector: Injector,
): Promise<StrykerInitializer> {
  return provideLogging(await provideLoggingBackend(injector, process.stdout))
    .provideValue(initializerTokens.out, console.log)
    .provideValue(coreTokens.execCommand, execCommand)
    .provideValue(coreTokens.execCommandSync, execCommandSync)
    .provideValue(coreTokens.resolveFromCwd, resolveFromCwd)
    .provideFactory(initializerTokens.npmRegistry, getRegistry)
    .provideFactory(initializerTokens.restClientNpm, createNpmRegistryClient)
    .provideClass(initializerTokens.npmClient, NpmClient)
    .provideClass(initializerTokens.configWriter, StrykerConfigWriter)
    .provideClass(initializerTokens.gitignoreWriter, GitignoreWriter)
    .provideClass(initializerTokens.inquirer, StrykerInquirer)
    .provideFactory(initializerTokens.customInitializers, createInitializers)
    .injectClass(StrykerInitializer);
}

export { initializerTokens };
