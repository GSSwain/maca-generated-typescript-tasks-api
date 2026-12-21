import type { Request, Response } from 'express';
import { requireParam } from '../utils/params.js';
import type { ProjectRepository } from '../repositories/ProjectRepository.js';

/**
 * Controller handling project CRUD operations.
 *
 * Express 5 natively forwards rejected promises from async handlers to the
 * error-handling middleware, so no manual try/catch wrappers are needed.
 */
export class ProjectController {
  constructor(private readonly repo: ProjectRepository) {}

  getAll = async (_req: Request, res: Response): Promise<void> => {
    const projects = await this.repo.getAllProjects();
    res.status(200).json(projects);
  };

  getById = async (req: Request, res: Response): Promise<void> => {
    const projectId = requireParam(req.params, 'projectId');
    const project = await this.repo.getProjectById(projectId);
    res.status(200).json(project);
  };

  create = async (req: Request, res: Response): Promise<void> => {
    const project = await this.repo.createProject(req.body);
    res.status(201).json(project);
  };

  update = async (req: Request, res: Response): Promise<void> => {
    const projectId = requireParam(req.params, 'projectId');
    const project = await this.repo.updateProject(projectId, req.body);
    res.status(200).json(project);
  };

  delete = async (req: Request, res: Response): Promise<void> => {
    const projectId = requireParam(req.params, 'projectId');
    await this.repo.deleteProject(projectId);
    res.status(204).end();
  };
}