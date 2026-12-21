import { Router } from 'express';
import { TaskController } from '../controllers/TaskController.js';
import { validate } from '../middleware/validate.js';
import { createTaskSchema, updateTaskSchema } from '../schemas/index.js';
import type { ProjectRepository } from '../repositories/ProjectRepository.js';

/**
 * Creates the task routes router, mounted under /api/projects/:projectId/tasks.
 */
export function createTaskRoutes(repo: ProjectRepository): Router {
  const router = Router({ mergeParams: true });
  const controller = new TaskController(repo);

  router.get('/', controller.getAll);
  router.post('/', validate(createTaskSchema), controller.create);
  router.get('/:taskId', controller.getById);
  router.put('/:taskId', validate(updateTaskSchema), controller.update);
  router.delete('/:taskId', controller.delete);

  return router;
}