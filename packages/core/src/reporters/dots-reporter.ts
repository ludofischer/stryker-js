import os from 'os';

import { styleText } from "node:util";
import { Reporter } from '@stryker-mutator/api/report';
import type { MutantResult } from '@stryker-mutator/api/core';

export class DotsReporter implements Reporter {
  public onMutantTested(result: MutantResult): void {
    let toLog: string;
    switch (result.status) {
      case 'Killed':
        toLog = '.';
        break;
      case 'Timeout':
        toLog = styleText("yellow", 'T');
        break;
      case 'Survived':
        toLog = styleText(["bold", "red"], 'S');
        break;
      case 'RuntimeError':
        toLog = styleText("yellow", 'E');
        break;
      default:
        toLog = '';
        break;
    }
    process.stdout.write(toLog);
  }

  public onMutationTestReportReady(): void {
    process.stdout.write(os.EOL);
  }
}
