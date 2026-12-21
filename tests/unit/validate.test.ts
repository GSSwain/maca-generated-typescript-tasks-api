import { describe, it, expect } from 'vitest';
import express from 'express';
import request from 'supertest';
import { z } from 'zod';
import { validate } from '../../src/middleware/validate.js';
import { errorHandler } from '../../src/middleware/errorHandler.js';

function createTestApp(schema: z.ZodType<unknown>) {
  const app = express();
  app.use(express.json());
  app.post('/test', validate(schema), (req, res) => {
    res.status(200).json({ body: req.body });
  });
  app.use(errorHandler);
  return app;
}

describe('validate middleware', () => {
  const schema = z.object({
    name: z.string().min(1),
    age: z.number().optional(),
  });

  it('passes valid body through', async () => {
    const app = createTestApp(schema);

    const res = await request(app)
      .post('/test')
      .send({ name: 'John', age: 30 });

    expect(res.status).toBe(200);
    expect(res.body.body).toEqual({ name: 'John', age: 30 });
  });

  it('returns 400 for invalid body', async () => {
    const app = createTestApp(schema);

    const res = await request(app)
      .post('/test')
      .send({ age: 30 });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
    expect(res.body).toHaveProperty('message');
  });

  it('strips unknown fields from valid body', async () => {
    const app = createTestApp(schema);

    const res = await request(app)
      .post('/test')
      .send({ name: 'John', unknown: 'field' });

    expect(res.status).toBe(200);
    expect(res.body.body).toEqual({ name: 'John' });
  });

  it('returns 400 for JSON array body', async () => {
    const app = createTestApp(schema);

    const res = await request(app)
      .post('/test')
      .set('Content-Type', 'application/json')
      .send('[1, 2, 3]');

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
    expect(res.body).toHaveProperty('message');
  });

  it('returns 400 for JSON string body', async () => {
    const app = createTestApp(schema);

    const res = await request(app)
      .post('/test')
      .set('Content-Type', 'application/json')
      .send('"just a string"');

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
    expect(res.body).toHaveProperty('message');
  });

  it('returns 400 for JSON number body', async () => {
    const app = createTestApp(schema);

    const res = await request(app)
      .post('/test')
      .set('Content-Type', 'application/json')
      .send('42');

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
    expect(res.body).toHaveProperty('message');
  });
});