import { Router } from 'express';
import { ProjectController } from '../controllers/ProjectController.js';
import { validate } from '../middleware/validate.js';
import { createProjectSchema, updateProjectSchema } from '../schemas/index.js';
import type { ProjectRepository } from '../repositories/ProjectRepository.js';

/**
 * Creates the project routes router.
 */
export function createProjectRoutes(repo: ProjectRepository): Router {
  const router = Router();
  const controller = new ProjectController(repo);

  router.get('/', controller.getAll);
  router.post('/', validate(createProjectSchema), controller.create);
  router.get('/:projectId', controller.getById);
  router.put('/:projectId', validate(updateProjectSchema), controller.update);
  router.delete('/:projectId', controller.delete);

  return router;
}