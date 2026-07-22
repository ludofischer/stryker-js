import { getRegistry } from '../../../src/initializer/npm-registry.js';
import { expect } from 'chai';
import { testInjector } from '@stryker-mutator/test-helpers';
import sinon from 'sinon';
import type { execCommandSync } from '../../../src/utils/exec.js';

const DEFAULT_REGISTRY = 'https://registry.npmjs.com';

describe('npm registry', () => {
  describe('get registry', () => {
    let oldNpmConfigRegistry: string | undefined;
    let oldNpmCommand: string | undefined;

    beforeEach(() => {
      oldNpmConfigRegistry = process.env.npm_config_registry;
      oldNpmCommand = process.env.npm_command;
    });

    afterEach(() => {
      process.env.npm_config_registry = oldNpmConfigRegistry;
      process.env.npm_command = oldNpmCommand;
    });

    it('should return default repository when run with npm command with no custom repository', () => {
      const execCommandSyncMock = sinon.spy();

      process.env.npm_config_registry = '';
      process.env.npm_command = 'value';

      const registry = getRegistry(testInjector.logger, execCommandSyncMock);

      expect(registry).to.equal(DEFAULT_REGISTRY);
      sinon.assert.callCount(execCommandSyncMock, 0);
    });

    it('should return default repository when run with npm command with custom repository', () => {
      const execCommandSyncMock = sinon.spy();
      process.env.npm_config_registry = 'foo';
      process.env.npm_command = 'value';

      const registry = getRegistry(testInjector.logger, execCommandSyncMock);

      expect(registry).to.equal('foo');
      sinon.assert.callCount(execCommandSyncMock, 0);
    });

    it('should return globally configured npm registry when run with node command', () => {
      const expectedRegistry = 'http://my.custom.npm.registry.stryker';
      const execCommandSyncMock = sinon.spy((_command, _options) => ({
        stdout: expectedRegistry,
      }));
      process.env.npm_config_registry = '';
      process.env.npm_command = '';

      const registry = getRegistry(
        testInjector.logger,
        execCommandSyncMock as unknown as typeof execCommandSync,
      );

      sinon.assert.calledOnceWithExactly(
        execCommandSyncMock,
        'npm config get --global registry',
        {
          timeout: 20000,
        },
      );

      expect(registry).to.equal(expectedRegistry);
    });

    it('should return default repository and warn the user if run with node command and the command failed', () => {
      const execCommandSyncMock = sinon.spy((_command, _options) => {
        throw new Error();
      });

      process.env.npm_config_registry = '';
      process.env.npm_command = '';

      const registry = getRegistry(
        testInjector.logger,
        execCommandSyncMock as unknown as typeof execCommandSync,
      );

      sinon.assert.calledOnceWithExactly(
        execCommandSyncMock,
        'npm config get --global registry',
        {
          timeout: 20000,
        },
      );

      expect(registry).to.equal(DEFAULT_REGISTRY);
      sinon.assert.calledOnceWithMatch(
        testInjector.logger.warn,
        'Could not run `npm config get --global registry` falling back to default npm registry.',
      );
    });
  });
});
