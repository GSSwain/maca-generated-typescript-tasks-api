import type { Request } from 'express';
import { ValidationError } from '../errors/index.js';

/**
 * Narrows an Express route parameter to a non-empty string.
 *
 * Express types model `req.params` values as `string | string[] | undefined`
 * because wildcard and repeated segments can yield non-string values. The
 * router only matches these routes when the segment is present, so this guard
 * exists primarily for type safety and fails fast with a 400 if it is ever hit.
 *
 * @param params - The raw route parameters attached to the request.
 * @param name - The parameter name to read.
 * @returns The parameter value as a string.
 * @throws ValidationError when the parameter is missing or not a non-empty string.
 */
export function requireParam(params: Request['params'], name: string): string {
  const value: unknown = params[name];
  if (typeof value !== 'string' || value.length === 0) {
    throw new ValidationError(`Route parameter "${name}" must be a non-empty string.`);
  }
  return value;
}