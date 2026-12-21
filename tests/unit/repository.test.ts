import { describe, it, expect, beforeEach } from 'vitest';
import { InMemoryRepository } from '../../src/repositories/InMemoryRepository.js';
import { NotFoundError } from '../../src/errors/index.js';

describe('InMemoryRepository', () => {
  let repo: InMemoryRepository;

  beforeEach(() => {
    repo = new InMemoryRepository();
  });

  describe('Project CRUD', () => {
    it('createProject generates a unique ID and stores the project', async () => {
      const project = await repo.createProject({ name: 'Test Project', description: 'Desc' });

      expect(project.id).toBeDefined();
      expect(project.id.length).toBeGreaterThan(0);
      expect(project.name).toBe('Test Project');
      expect(project.description).toBe('Desc');
      expect(project.tasks).toEqual([]);
    });

    it('createProject generates unique IDs for different projects', async () => {
      const p1 = await repo.createProject({ name: 'P1' });
      const p2 = await repo.createProject({ name: 'P2' });

      expect(p1.id).not.toBe(p2.id);
    });

    it('getAllProjects returns all created projects', async () => {
      await repo.createProject({ name: 'P1' });
      await repo.createProject({ name: 'P2' });

      const projects = await repo.getAllProjects();

      expect(projects).toHaveLength(2);
      expect(projects.map((p) => p.name)).toEqual(['P1', 'P2']);
    });

    it('getAllProjects returns empty array when no projects exist', async () => {
      const projects = await repo.getAllProjects();
      expect(projects).toEqual([]);
    });

    it('getProjectById returns the correct project', async () => {
      const created = await repo.createProject({ name: 'FindMe' });

      const found = await repo.getProjectById(created.id);

      expect(found.id).toBe(created.id);
      expect(found.name).toBe('FindMe');
    });

    it('getProjectById throws NotFoundError for non-existent project', async () => {
      await expect(repo.getProjectById('nonexistent')).rejects.toThrow(NotFoundError);
    });

    it('updateProject updates name and description', async () => {
      const created = await repo.createProject({ name: 'Old', description: 'OldDesc' });

      const updated = await repo.updateProject(created.id, {
        name: 'New',
        description: 'NewDesc',
      });

      expect(updated.name).toBe('New');
      expect(updated.description).toBe('NewDesc');
    });

    it('updateProject with null description removes the description', async () => {
      const created = await repo.createProject({ name: 'Test', description: 'ToRemove' });

      const updated = await repo.updateProject(created.id, { description: null });

      expect(updated.description).toBeUndefined();
    });

    it('updateProject throws NotFoundError for non-existent project', async () => {
      await expect(repo.updateProject('nonexistent', { name: 'X' })).rejects.toThrow(
        NotFoundError
      );
    });

    it('deleteProject removes the project', async () => {
      const created = await repo.createProject({ name: 'ToDelete' });

      await repo.deleteProject(created.id);

      await expect(repo.getProjectById(created.id)).rejects.toThrow(NotFoundError);
    });

    it('deleteProject throws NotFoundError for non-existent project', async () => {
      await expect(repo.deleteProject('nonexistent')).rejects.toThrow(NotFoundError);
    });

    it('deleteProject removes all associated tasks', async () => {
      const project = await repo.createProject({ name: 'WithTasks' });
      await repo.createTask(project.id, { title: 'Task1' });
      await repo.createTask(project.id, { title: 'Task2' });

      await repo.deleteProject(project.id);

      await expect(repo.getProjectById(project.id)).rejects.toThrow(NotFoundError);
    });

    it('returned projects are clones (not mutable references)', async () => {
      const created = await repo.createProject({ name: 'Original' });

      created.name = 'Mutated';

      const fetched = await repo.getProjectById(created.id);
      expect(fetched.name).toBe('Original');
    });
  });

  describe('Task CRUD', () => {
    let projectId: string;

    beforeEach(async () => {
      const project = await repo.createProject({ name: 'Host' });
      projectId = project.id;
    });

    it('createTask appends a task to the project', async () => {
      const task = await repo.createTask(projectId, { title: 'New Task', description: 'Desc' });

      expect(task.id).toBeDefined();
      expect(task.title).toBe('New Task');
      expect(task.description).toBe('Desc');
      expect(task.completed).toBe(false);

      const tasks = await repo.getTasksByProject(projectId);
      expect(tasks).toHaveLength(1);
    });

    it('createTask throws NotFoundError for non-existent project', async () => {
      await expect(
        repo.createTask('nonexistent', { title: 'Orphan' })
      ).rejects.toThrow(NotFoundError);
    });

    it('getTasksByProject returns empty array for project with no tasks', async () => {
      const tasks = await repo.getTasksByProject(projectId);
      expect(tasks).toEqual([]);
    });

    it('getTaskById returns the correct task', async () => {
      const created = await repo.createTask(projectId, { title: 'FindTask' });

      const found = await repo.getTaskById(projectId, created.id);

      expect(found.id).toBe(created.id);
      expect(found.title).toBe('FindTask');
    });

    it('getTaskById throws NotFoundError for non-existent task', async () => {
      await expect(repo.getTaskById(projectId, 'nonexistent')).rejects.toThrow(NotFoundError);
    });

    it('getTaskById throws NotFoundError for non-existent project', async () => {
      await expect(repo.getTaskById('nonexistent', 'nonexistent')).rejects.toThrow(NotFoundError);
    });

    it('updateTask updates title, description, and completed', async () => {
      const task = await repo.createTask(projectId, { title: 'Old', description: 'OldDesc' });

      const updated = await repo.updateTask(projectId, task.id, {
        title: 'New',
        description: 'NewDesc',
        completed: true,
      });

      expect(updated.title).toBe('New');
      expect(updated.description).toBe('NewDesc');
      expect(updated.completed).toBe(true);
    });

    it('updateTask with null description removes the description', async () => {
      const task = await repo.createTask(projectId, { title: 'Test', description: 'ToRemove' });

      const updated = await repo.updateTask(projectId, task.id, { description: null });

      expect(updated.description).toBeUndefined();
    });

    it('updateTask throws NotFoundError for non-existent task', async () => {
      await expect(
        repo.updateTask(projectId, 'nonexistent', { title: 'X' })
      ).rejects.toThrow(NotFoundError);
    });

    it('updateTask throws NotFoundError for non-existent project', async () => {
      await expect(
        repo.updateTask('nonexistent', 'nonexistent', { title: 'X' })
      ).rejects.toThrow(NotFoundError);
    });

    it('deleteTask removes the task from the project', async () => {
      const task = await repo.createTask(projectId, { title: 'ToDelete' });

      await repo.deleteTask(projectId, task.id);

      await expect(repo.getTaskById(projectId, task.id)).rejects.toThrow(NotFoundError);
    });

    it('deleteTask throws NotFoundError for non-existent task', async () => {
      await expect(repo.deleteTask(projectId, 'nonexistent')).rejects.toThrow(NotFoundError);
    });

    it('deleteTask throws NotFoundError for non-existent project', async () => {
      await expect(repo.deleteTask('nonexistent', 'nonexistent')).rejects.toThrow(NotFoundError);
    });

    it('returned tasks are clones (not mutable references)', async () => {
      const created = await repo.createTask(projectId, { title: 'Original' });

      created.title = 'Mutated';

      const fetched = await repo.getTaskById(projectId, created.id);
      expect(fetched.title).toBe('Original');
    });
  });

  describe('Cross-project isolation', () => {
    it('tasks in one project are not visible in another', async () => {
      const p1 = await repo.createProject({ name: 'P1' });
      const p2 = await repo.createProject({ name: 'P2' });

      await repo.createTask(p1.id, { title: 'Task in P1' });

      const tasksP1 = await repo.getTasksByProject(p1.id);
      const tasksP2 = await repo.getTasksByProject(p2.id);

      expect(tasksP1).toHaveLength(1);
      expect(tasksP2).toHaveLength(0);
    });

    it('getTaskById does not find tasks from other projects', async () => {
      const p1 = await repo.createProject({ name: 'P1' });
      const p2 = await repo.createProject({ name: 'P2' });

      const task = await repo.createTask(p1.id, { title: 'Task in P1' });

      await expect(repo.getTaskById(p2.id, task.id)).rejects.toThrow(NotFoundError);
    });
  });
});