import { promises as fsPromises } from 'fs';
import path from 'path';
import { fileURLToPath, URL } from 'url';

import { expect } from 'chai';
import { x, xSync } from 'tinyexec';
import { it } from 'mocha';

import { expectMetricsJsonToMatchSnapshot } from '../../../helpers.js';

const rootResolve = path.resolve.bind(
  path,
  fileURLToPath(new URL('..', import.meta.url)),
);

describe('in place', () => {
  /**
   * @type {string}
   */
  let originalAddJSContent;
  function readAddJS() {
    return fsPromises.readFile(rootResolve('src', 'add.js'), 'utf-8');
  }
  before(async () => {
    originalAddJSContent = await readAddJS();
  });
  afterEach(async () => {
    await fsPromises.rm(rootResolve('reports'), {
      force: true,
      recursive: true,
    });
    await fsPromises.rm(rootResolve('.lock'), { force: true, recursive: true });
  });
  it('should reset files after a successful run', async () => {
    xSync('stryker', ['run'], { throwOnError: true });
    const addJSContent = await fsPromises.readFile(
      rootResolve('src', 'add.js'),
      'utf-8',
    );
    expect(addJSContent).eq(originalAddJSContent);
  });
  it('should report correct score', async () => {
    xSync('stryker', ['run'], { throwOnError: true });
    await expectMetricsJsonToMatchSnapshot();
  });
  it('should also reset the files if Stryker exits unexpectedly', async () => {
    // Arrange
    let addJSMutatedContent;
    await fsPromises.writeFile(rootResolve('.lock'), ''); // this will lock the test run completion
    const onGoingStrykerRun = x('node', [
      path.resolve('..', '..', 'node_modules', '.bin', 'stryker'),
      'run',
    ]);
    onGoingStrykerRun.process.stdout.on('data', (data) => {
      if (data.toString().includes('Starting initial test run')) {
        readAddJS()
          .then((content) => {
            addJSMutatedContent = content;
          })
          .catch((err) => {
            expect.fail(err);
          })
          .finally(() => {
            // No, mr bond, it is time to die!
            onGoingStrykerRun.kill();
          });
      }
    });
    // Act
    await onGoingStrykerRun;
    // Assert
    expect(onGoingStrykerRun.killed).eq(true);
    expect(await readAddJS()).eq(originalAddJSContent);
    expect(addJSMutatedContent).not.eq(originalAddJSContent);
  });
});
