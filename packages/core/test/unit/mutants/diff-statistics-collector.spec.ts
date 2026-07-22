import { expect } from 'chai';
import { styleText } from 'node:util';

import {
  DiffChanges,
  DiffStatisticsCollector,
} from '../../../src/mutants/diff-statistics-collector.js';

describe(DiffStatisticsCollector.name, () => {
  it('should count changes', () => {
    const sut = new DiffStatisticsCollector();
    sut.count('src/foo.js', 'added', 40);
    sut.count('src/foo.js', 'added');
    sut.count('src/foo.js', 'added');
    sut.count('src/foo.js', 'removed');
    sut.count('src/foo.js', 'removed');
    sut.count('src/foo.js', 'removed', 40);
    const expected: DiffChanges = { added: 42, removed: 42 };
    expect(sut.changesByFile.get('src/foo.js')).deep.eq(expected);
  });

  it('should not count when the net-change is 0', () => {
    const sut = new DiffStatisticsCollector();
    sut.count('src/foo.js', 'added', 0);
    sut.count('src/foo.js', 'removed', 0);
    expect(sut.changesByFile.get('src/foo.js')).undefined;
  });

  it('should give a totals report', () => {
    const sut = new DiffStatisticsCollector();
    sut.count('src/foo.js', 'added', 40);
    sut.count('src/bar.js', 'added');
    sut.count('src/baz.js', 'removed');
    const expected = `${styleText('yellowBright', String(3))} files changed (${styleText('greenBright', '+41')} ${styleText('redBright', '-1')})`;
    const actual = sut.createTotalsReport();
    expect(actual).eq(expected);
  });

  it('should give a detailed report', () => {
    const sut = new DiffStatisticsCollector();
    sut.count('src/foo.js', 'added', 40);
    sut.count('src/bar.js', 'added');
    sut.count('src/baz.js', 'removed');
    const expected = [
      `src/foo.js ${styleText('greenBright', '+40')} ${styleText('redBright', '-0')}`,
      `src/bar.js ${styleText('greenBright', '+1')} ${styleText('redBright', '-0')}`,
      `src/baz.js ${styleText('greenBright', '+0')} ${styleText('redBright', '-1')}`,
    ];
    const actual = sut.createDetailedReport();
    expect(actual).deep.eq(expected);
  });

  it('should support empty reports', () => {
    const sut = new DiffStatisticsCollector();
    expect(sut.createDetailedReport()).lengthOf(0);
    expect(sut.createTotalsReport()).eq(
      `${styleText('yellowBright', String(0))} files changed (${styleText('greenBright', '+0')} ${styleText('redBright', '-0')})`,
    );
  });
});
