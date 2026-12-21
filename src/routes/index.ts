import { Router } from 'express';
import { createProjectRoutes } from './projectRoutes.js';
import { createTaskRoutes } from './taskRoutes.js';
import { createHealthRoutes } from './healthRoutes.js';
import type { ProjectRepository } from '../repositories/ProjectRepository.js';

/**
 * Creates the main API router, mounting all sub-routers.
 */
export function createRoutes(repo: ProjectRepository): Router {
  const router = Router();

  // Health check
  router.use(createHealthRoutes());

  // Project CRUD
  router.use('/api/projects', createProjectRoutes(repo));

  // Task CRUD nested under projects
  router.use('/api/projects/:projectId/tasks', createTaskRoutes(repo));

  return router;
}