import { describe, it, expect } from 'vitest';
import express from 'express';
import request from 'supertest';
import { errorHandler } from '../../src/middleware/errorHandler.js';
import { AppError, NotFoundError, ValidationError } from '../../src/errors/index.js';

function createTestApp(errorToThrow: Error) {
  const app = express();
  app.get('/test', () => {
    throw errorToThrow;
  });
  app.use(errorHandler);
  return app;
}

describe('errorHandler middleware', () => {
  it('handles AppError with correct status code', async () => {
    const app = createTestApp(new AppError('Custom error', 422));

    const res = await request(app).get('/test');

    expect(res.status).toBe(422);
    expect(res.body).toEqual({
      error: 'Unprocessable Entity',
      message: 'Custom error',
    });
  });

  it('handles NotFoundError with 404', async () => {
    const app = createTestApp(new NotFoundError('Not found'));

    const res = await request(app).get('/test');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      error: 'Not Found',
      message: 'Not found',
    });
  });

  it('handles ValidationError with 400', async () => {
    const app = createTestApp(new ValidationError('Invalid input'));

    const res = await request(app).get('/test');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: 'Bad Request',
      message: 'Invalid input',
    });
  });

  it('handles errors with status property', async () => {
    const error = new Error('HTTP error') as Error & { status: number };
    error.status = 403;

    const app = createTestApp(error);

    const res = await request(app).get('/test');

    expect(res.status).toBe(403);
    expect(res.body).toEqual({
      error: 'Forbidden',
      message: 'HTTP error',
    });
  });

  it('handles generic errors with 500', async () => {
    const app = createTestApp(new Error('Unexpected'));

    const res = await request(app).get('/test');

    expect(res.status).toBe(500);
    expect(res.body).toEqual({
      error: 'Internal Server Error',
      message: 'An unexpected error occurred',
    });
  });

  it('handles non-Error thrown values', async () => {
    const app = express();
    app.get('/test', (_req, _res, next) => {
      // Use next() to pass the error to the error handler middleware
      // instead of throwing a non-Error which causes unhandled rejection
      next('string error');
    });
    app.use(errorHandler);

    const res = await request(app).get('/test');

    expect(res.status).toBe(500);
    expect(res.body).toEqual({
      error: 'Internal Server Error',
      message: 'An unexpected error occurred',
    });
  });

  it('falls back to 500 for AppError with out-of-range status code', async () => {
    const app = createTestApp(new AppError('Bad status', 999));

    const res = await request(app).get('/test');

    expect(res.status).toBe(500);
    expect(res.body).toEqual({
      error: 'Internal Server Error',
      message: 'An unexpected error occurred',
    });
  });

  it('falls back to 500 for AppError with negative status code', async () => {
    const app = createTestApp(new AppError('Negative status', -1));

    const res = await request(app).get('/test');

    expect(res.status).toBe(500);
    expect(res.body).toEqual({
      error: 'Internal Server Error',
      message: 'An unexpected error occurred',
    });
  });

  it('falls back to 500 for error with invalid status property', async () => {
    const error = new Error('Bad status') as Error & { status: number };
    error.status = 999;

    const app = createTestApp(error);

    const res = await request(app).get('/test');

    expect(res.status).toBe(500);
    expect(res.body).toEqual({
      error: 'Internal Server Error',
      message: 'An unexpected error occurred',
    });
  });

  it('falls back to 500 for error with non-integer status property', async () => {
    const error = new Error('Float status') as Error & { status: number };
    error.status = 404.5;

    const app = createTestApp(error);

    const res = await request(app).get('/test');

    expect(res.status).toBe(500);
    expect(res.body).toEqual({
      error: 'Internal Server Error',
      message: 'An unexpected error occurred',
    });
  });

  it('falls back to 500 for error with status but no message property', async () => {
    const app = express();
    app.get('/test', (_req, _res, next) => {
      // Create an object with status but no message
      const errWithStatusNoMessage = { status: 404 } as unknown as Error;
      next(errWithStatusNoMessage);
    });
    app.use(errorHandler);

    const res = await request(app).get('/test');

    // Since hasHttpStatus now requires both status AND message to be valid,
    // an error with status but no message falls through to 500
    expect(res.status).toBe(500);
    expect(res.body).toEqual({
      error: 'Internal Server Error',
      message: 'An unexpected error occurred',
    });
  });
});