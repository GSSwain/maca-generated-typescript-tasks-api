import { Router, type Request, type Response } from 'express';

/**
 * Creates the health-check router.
 */
export function createHealthRoutes(): Router {
  const router = Router();

  router.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({ status: 'ok' });
  });

  return router;
}