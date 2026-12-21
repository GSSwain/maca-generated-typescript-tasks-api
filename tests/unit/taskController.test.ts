import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TaskController } from '../../src/controllers/TaskController.js';
import { InMemoryRepository } from '../../src/repositories/InMemoryRepository.js';
import { NotFoundError } from '../../src/errors/index.js';
import { mockRes } from '../helpers/mockResponse.js';
import type { Request, Response } from 'express';

describe('TaskController', () => {
  let repo: InMemoryRepository;
  let controller: TaskController;
  let projectId: string;

  beforeEach(async () => {
    repo = new InMemoryRepository();
    controller = new TaskController(repo);
    const project = await repo.createProject({ name: 'Host' });
    projectId = project.id;
  });

  it('getAll returns 200 with tasks array', async () => {
    await repo.createTask(projectId, { title: 'T1' });

    const mock = mockRes();
    const req = { params: { projectId } } as unknown as Request;

    await controller.getAll(req, mock.res as Response);

    expect(mock.statusCode).toBe(200);
    expect(mock.body).toHaveLength(1);
  });

  it('getById returns 200 with task', async () => {
    const task = await repo.createTask(projectId, { title: 'FindTask' });

    const mock = mockRes();
    const req = { params: { projectId, taskId: task.id } } as unknown as Request;

    await controller.getById(req, mock.res as Response);

    expect(mock.statusCode).toBe(200);
    expect((mock.body as { title: string }).title).toBe('FindTask');
  });

  it('getById rejects with NotFoundError for missing task', async () => {
    const mock = mockRes();
    const req = { params: { projectId, taskId: 'nonexistent' } } as unknown as Request;

    await expect(controller.getById(req, mock.res as Response)).rejects.toThrow(NotFoundError);
  });

  it('create returns 201 with created task', async () => {
    const mock = mockRes();
    const req = {
      params: { projectId },
      body: { title: 'NewTask' },
    } as unknown as Request;

    await controller.create(req, mock.res as Response);

    expect(mock.statusCode).toBe(201);
    expect((mock.body as { title: string }).title).toBe('NewTask');
  });

  it('create rejects with NotFoundError for missing project', async () => {
    const mock = mockRes();
    const req = {
      params: { projectId: 'nonexistent' },
      body: { title: 'Orphan' },
    } as unknown as Request;

    await expect(controller.create(req, mock.res as Response)).rejects.toThrow(NotFoundError);
  });

  it('update returns 200 with updated task', async () => {
    const task = await repo.createTask(projectId, { title: 'Old' });

    const mock = mockRes();
    const req = {
      params: { projectId, taskId: task.id },
      body: { title: 'Updated', completed: true },
    } as unknown as Request;

    await controller.update(req, mock.res as Response);

    expect(mock.statusCode).toBe(200);
    expect((mock.body as { title: string }).title).toBe('Updated');
    expect((mock.body as { completed: boolean }).completed).toBe(true);
  });

  it('delete returns 204', async () => {
    const task = await repo.createTask(projectId, { title: 'ToDelete' });

    const mock = mockRes();
    const req = { params: { projectId, taskId: task.id } } as unknown as Request;

    await controller.delete(req, mock.res as Response);

    expect(mock.statusCode).toBe(204);
  });

  it('delete rejects with NotFoundError for missing task', async () => {
    const mock = mockRes();
    const req = { params: { projectId, taskId: 'nonexistent' } } as unknown as Request;

    await expect(controller.delete(req, mock.res as Response)).rejects.toThrow(NotFoundError);
  });
});