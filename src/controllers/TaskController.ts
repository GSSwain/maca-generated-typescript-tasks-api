import type { Request, Response } from 'express';
import { requireParam } from '../utils/params.js';
import type { ProjectRepository } from '../repositories/ProjectRepository.js';

/**
 * Controller handling task CRUD operations scoped to a project.
 *
 * Express 5 natively forwards rejected promises from async handlers to the
 * error-handling middleware, so no manual try/catch wrappers are needed.
 */
export class TaskController {
  constructor(private readonly repo: ProjectRepository) {}

  getAll = async (req: Request, res: Response): Promise<void> => {
    const projectId = requireParam(req.params, 'projectId');
    const tasks = await this.repo.getTasksByProject(projectId);
    res.status(200).json(tasks);
  };

  getById = async (req: Request, res: Response): Promise<void> => {
    const projectId = requireParam(req.params, 'projectId');
    const taskId = requireParam(req.params, 'taskId');
    const task = await this.repo.getTaskById(projectId, taskId);
    res.status(200).json(task);
  };

  create = async (req: Request, res: Response): Promise<void> => {
    const projectId = requireParam(req.params, 'projectId');
    const task = await this.repo.createTask(projectId, req.body);
    res.status(201).json(task);
  };

  update = async (req: Request, res: Response): Promise<void> => {
    const projectId = requireParam(req.params, 'projectId');
    const taskId = requireParam(req.params, 'taskId');
    const task = await this.repo.updateTask(projectId, taskId, req.body);
    res.status(200).json(task);
  };

  delete = async (req: Request, res: Response): Promise<void> => {
    const projectId = requireParam(req.params, 'projectId');
    const taskId = requireParam(req.params, 'taskId');
    await this.repo.deleteTask(projectId, taskId);
    res.status(204).end();
  };
}