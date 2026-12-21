import type { Response } from 'express';

/**
 * Builds a minimal Express `Response` mock whose `statusCode` / `body`
 * properties are LIVE getters over a mutable state object.
 *
 * The previous `{ res, ...result }` spread copied `statusCode`/`body` by value
 * at creation time, so the controller's later `res.status(...)` /
 * `res.json(...)` calls were never observed. Getters keep the returned view
 * in sync with the mock's internal state.
 */
export function mockRes(): { res: Response; statusCode: number; body: unknown } {
  const state = { statusCode: 0, body: undefined as unknown };

  const res = {
    status(code: number) {
      state.statusCode = code;
      return res;
    },
    json(data: unknown) {
      state.body = data;
      return res;
    },
    send(data?: unknown) {
      state.body = data;
      return res;
    },
    end(data?: unknown) {
      if (data !== undefined) {
        state.body = data;
      }
      return res;
    },
  } as unknown as Response;

  return {
    res,
    get statusCode() {
      return state.statusCode;
    },
    get body() {
      return state.body;
    },
  };
}