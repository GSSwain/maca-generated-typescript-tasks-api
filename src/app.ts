import express, { type Express } from 'express';
import { InMemoryRepository } from './repositories/InMemoryRepository.js';
import type { ProjectRepository } from './repositories/ProjectRepository.js';
import { createRoutes } from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';

/**
 * Creates and configures the Express application.
 *
 * @param repo - Optional repository instance (for testing with a fresh state).
 * @returns The configured Express app.
 */
export function createApp(repo?: ProjectRepository): Express {
  const app = express();

  app.use(express.json());

  const projectRepo = repo ?? new InMemoryRepository();
  app.use(createRoutes(projectRepo));

  // 404 catch-all for unmatched routes
  app.use((_req, res) => {
    res.status(404).json({ error: 'Not Found', message: 'Route not found' });
  });

  // Global error handler (must be last)
  app.use(errorHandler);

  return app;
}