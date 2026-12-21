import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ProjectController } from '../../src/controllers/ProjectController.js';
import { InMemoryRepository } from '../../src/repositories/InMemoryRepository.js';
import { NotFoundError } from '../../src/errors/index.js';
import { mockRes } from '../helpers/mockResponse.js';
import type { Request, Response } from 'express';

describe('ProjectController', () => {
  let repo: InMemoryRepository;
  let controller: ProjectController;

  beforeEach(() => {
    repo = new InMemoryRepository();
    controller = new ProjectController(repo);
  });

  it('getAll returns 200 with projects array', async () => {
    await repo.createProject({ name: 'P1' });

    const mock = mockRes();

    await controller.getAll({} as Request, mock.res as Response);

    expect(mock.statusCode).toBe(200);
    expect(mock.body).toHaveLength(1);
  });

  it('getById returns 200 with project', async () => {
    const project = await repo.createProject({ name: 'FindMe' });

    const mock = mockRes();
    const req = { params: { projectId: project.id } } as unknown as Request;

    await controller.getById(req, mock.res as Response);

    expect(mock.statusCode).toBe(200);
    expect((mock.body as { name: string }).name).toBe('FindMe');
  });

  it('getById rejects with NotFoundError for missing project', async () => {
    const mock = mockRes();
    const req = { params: { projectId: 'nonexistent' } } as unknown as Request;

    await expect(controller.getById(req, mock.res as Response)).rejects.toThrow(NotFoundError);
  });

  it('create returns 201 with created project', async () => {
    const mock = mockRes();
    const req = { body: { name: 'NewProject' } } as unknown as Request;

    await controller.create(req, mock.res as Response);

    expect(mock.statusCode).toBe(201);
    expect((mock.body as { name: string }).name).toBe('NewProject');
  });

  it('update returns 200 with updated project', async () => {
    const project = await repo.createProject({ name: 'Old' });

    const mock = mockRes();
    const req = {
      params: { projectId: project.id },
      body: { name: 'Updated' },
    } as unknown as Request;

    await controller.update(req, mock.res as Response);

    expect(mock.statusCode).toBe(200);
    expect((mock.body as { name: string }).name).toBe('Updated');
  });

  it('delete returns 204', async () => {
    const project = await repo.createProject({ name: 'ToDelete' });

    const mock = mockRes();
    const req = { params: { projectId: project.id } } as unknown as Request;

    await controller.delete(req, mock.res as Response);

    expect(mock.statusCode).toBe(204);
  });

  it('delete rejects with NotFoundError for missing project', async () => {
    const mock = mockRes();
    const req = { params: { projectId: 'nonexistent' } } as unknown as Request;

    await expect(controller.delete(req, mock.res as Response)).rejects.toThrow(NotFoundError);
  });
});