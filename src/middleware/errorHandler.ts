import { STATUS_CODES } from 'node:http';
import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../errors/index.js';

/**
 * Type guard to check if an object has a numeric `status` property
 * and a string `message` property (useful for errors from external
 * libraries like http-errors).
 */
function hasHttpStatus(err: unknown): err is { status: number; message: string } {
  return (
    typeof err === 'object' &&
    err !== null &&
    'status' in err &&
    typeof (err as Record<string, unknown>).status === 'number' &&
    'message' in err &&
    typeof (err as Record<string, unknown>).message === 'string'
  );
}

/**
 * Validates that a numeric value is a legitimate HTTP status code.
 * Returns true only for integers in the 400–599 range that exist in STATUS_CODES.
 */
function isValidHttpStatusCode(code: number): boolean {
  return (
    Number.isInteger(code) &&
    code >= 400 &&
    code <= 599 &&
    STATUS_CODES[code] !== undefined
  );
}

/**
 * Derives a human-readable error name from the HTTP status code.
 * Uses Node's canonical STATUS_CODES table for comprehensive coverage.
 */
function errorNameForStatus(status: number): string {
  return STATUS_CODES[status] ?? 'Error';
}

/**
 * Global Express error-handling middleware.
 *
 * Catches all errors and returns structured JSON responses:
 * `{ error: string, message: string }`.
 *
 * Handles:
 * - {@link AppError} subclasses (with explicit statusCode)
 * - Errors with a `status` property (e.g. from http-errors)
 * - Generic errors (returns 500)
 *
 * @param err - The error object (may be any value thrown by Express handlers).
 * @param _req - The Express request object.
 * @param res - The Express response object.
 * @param _next - The next middleware function (used when headers already sent).
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Guard against writing to a response that has already started streaming
  if (res.headersSent) {
    _next(err);
    return;
  }

  // Handle our custom AppError subclasses
  if (err instanceof AppError) {
    if (isValidHttpStatusCode(err.statusCode)) {
      res.status(err.statusCode).json({
        error: errorNameForStatus(err.statusCode),
        message: err.message,
      });
      return;
    }
    // Fall through to 500 if status code is invalid
  }

  // Handle errors with a `status` property from external libraries
  if (hasHttpStatus(err)) {
    if (isValidHttpStatusCode(err.status)) {
      res.status(err.status).json({
        error: errorNameForStatus(err.status),
        message: err.message,
      });
      return;
    }
    // Fall through to 500 if status code is invalid
  }

  // Fallback: 500 Internal Server Error — log the original error for observability
  console.error('[unhandled error]', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: 'An unexpected error occurred',
  });
}