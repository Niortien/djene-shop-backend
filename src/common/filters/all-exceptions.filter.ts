import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { QueryFailedError } from 'typeorm';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Internal server error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      message = typeof res === 'object' && 'message' in res
        ? (res as { message: string | string[] }).message
        : exception.message;
    } else if (exception instanceof QueryFailedError) {
      status = HttpStatus.CONFLICT;
      message = this.handleDatabaseError(exception);
    } else {
      this.logger.error('Unhandled exception', exception instanceof Error ? exception.stack : String(exception));
    }

    response.status(status).json({
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message,
    });
  }

  private handleDatabaseError(error: QueryFailedError): string {
    const detail = (error as unknown as { detail?: string; code?: string }).detail ?? '';
    const code = (error as unknown as { code?: string }).code ?? '';

    if (code === '23505') return `Duplicate entry: ${detail}`;
    if (code === '23503') return `Foreign key violation: ${detail}`;
    if (code === '23502') return `Not null violation: ${detail}`;
    return 'Database operation failed';
  }
}
