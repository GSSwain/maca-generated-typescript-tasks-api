import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { z } from 'zod';
import { ValidationError } from '../errors/index.js';

/**
 * Flattens Zod issues into a single human-readable message.
 * Only prefixes the path when it is non-empty (schema-level issues have empty paths).
 */
function formatIssues(issues: z.ZodIssue[]): string {
  return issues
    .map((issue) => {
      const path = issue.path.map(String).join('.');
      return path.length > 0 ? `${path}: ${issue.message}` : issue.message;
    })
    .join(', ');
}

/**
 * Express middleware that validates `req.body` against the given Zod schema.
 *
 * On success the parsed (and stripped) payload replaces `req.body`; on failure
 * a {@link ValidationError} is forwarded to the error handler.
 */
export function validate<T>(schema: z.ZodType<T>): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      next(new ValidationError(formatIssues(result.error.issues)));
      return;
    }

    req.body = result.data;
    next();
  };
}