import {
  CallHandler,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Observable, tap } from 'rxjs';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  intercept(
    context: ExecutionContext,
    next: CallHandler<any>,
  ): Observable<unknown> {
    if (context.getType() !== 'http') return next.handle();

    const http = context.switchToHttp();
    const { method, path } = http.getRequest<Request>();
    const response = http.getResponse<Response>();
    const handler = `${context.getClass().name}.${context.getHandler().name}`;
    const startedAt = performance.now();

    const log = (status: number): void => {
      const duration = Math.round(performance.now() - startedAt);
      this.logger.log(`${method} ${path} ${status} ${duration}ms (${handler})`);
    };

    return next.handle().pipe(
      tap({
        complete: () => log(response.statusCode),
        error: (error: unknown) => log(this.getErrorStatus(error)),
      }),
    );
  }

  private getErrorStatus(error: unknown): number {
    return error instanceof HttpException
      ? error.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;
  }
}
