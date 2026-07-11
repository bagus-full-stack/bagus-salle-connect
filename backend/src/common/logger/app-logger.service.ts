import { ConsoleLogger, Injectable, Scope } from '@nestjs/common';

@Injectable({ scope: Scope.TRANSIENT })
export class AppLoggerService extends ConsoleLogger {
  private isProduction = process.env.NODE_ENV === 'production';

  log(message: any, context?: string) {
    this.printLog('info', message, context);
  }

  error(message: any, stack?: string, context?: string) {
    this.printLog('error', message, context, stack);
  }

  warn(message: any, context?: string) {
    this.printLog('warn', message, context);
  }

  debug(message: any, context?: string) {
    if (!this.isProduction) {
      this.printLog('debug', message, context);
    }
  }

  verbose(message: any, context?: string) {
    if (!this.isProduction) {
      this.printLog('verbose', message, context);
    }
  }

  private printLog(level: string, message: any, context?: string, stack?: string) {
    if (this.isProduction) {
      const logEntry = {
        level,
        message,
        timestamp: new Date().toISOString(),
        context: context || this.context,
        stack
      };
      console.log(JSON.stringify(logEntry));
    } else {
      if (level === 'info') super.log(message, context);
      if (level === 'error') super.error(message, stack, context);
      if (level === 'warn') super.warn(message, context);
      if (level === 'debug') super.debug(message, context);
      if (level === 'verbose') super.verbose(message, context);
    }
  }
}
