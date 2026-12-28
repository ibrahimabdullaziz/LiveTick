import type { Request } from 'express';
import {
  ArgumentsHost,
  Catch,
  HttpException,
  HttpStatus,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';

interface ErrorBody {
  statusCode: number;
  errorCode: string;
  message: string | string[];
  path: string;
  timestamp: string;
}

@Catch()
export class AllExceptionsFilter extends BaseExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  override catch(exception: unknown, host: ArgumentsHost): void {
    const request = host.switchToHttp().getRequest<Request>();
    const httpException = this.toHttpException(exception);
    const status = httpException.getStatus();

    if (status >= 500) {
      this.logServerError(httpException, request);
    }

    const body: ErrorBody = {
      statusCode: status,
      errorCode: httpException.errorCode ?? HttpStatus[status] ?? 'UNKNOWN',
      message: this.getMessage(httpException),
      path: request.path,
      timestamp: new Date().toISOString(),
    };

    super.catch(
      new HttpException(body, status, { cause: httpException }),
      host,
    );
  }

  private toHttpException(exception: unknown): HttpException {
    if (exception instanceof HttpException) return exception;

    if (this.isClientHttpError(exception)) {
      return new HttpException(exception.message, exception.statusCode, {
        cause: exception,
      });
    }

    return new InternalServerErrorException('Internal Server Error', {
      cause: exception,
    });
  }

  private isClientHttpError(
    exception: unknown,
  ): exception is Error & { statusCode: number } {
    return (
      exception instanceof Error &&
      'expose' in exception &&
      exception.expose === true &&
      'statusCode' in exception &&
      typeof exception.statusCode === 'number'
    );
  }

  private getErrorCode(exception: HttpException, status: number): string {
    const response = exception.getResponse();
    if (
      typeof response === 'object' &&
      response !== null &&
      'errorCode' in response &&
      typeof response.errorCode === 'string'
    ) {
      return response.errorCode;
    }

    return HttpStatus[status] ?? 'UNKNOWN';
  }

  private getMessage(exception: HttpException): string | string[] {
    const response = exception.getResponse();
    if (
      typeof response === 'object' &&
      response !== null &&
      'message' in response
    ) {
      return response.message as string | string[];
    }

    return exception.message;
  }

  private logServerError(exception: HttpException, request: Request): void {
    const source =
      exception.cause instanceof Error ? exception.cause : exception;
    this.logger.error(`${request.method} ${request.path}`, source.stack);
  }
}
