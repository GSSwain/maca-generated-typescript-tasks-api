import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import type { Express } from 'express';

/**
 * HTTP-level integration tests for the Tasks & Projects REST API.
 *
 * Every scenario runs against a freshly created application instance, which owns
 * a brand new in-memory repository, so no state leaks between tests.
 */
describe('API Integration Tests', () => {
  let app: Express;

  beforeEach(() => {
    app = createApp();
  });

  describe('GET /health', () => {
    it('returns 200 with status ok', async () => {
      const res = await request(app).get('/health');

      expect(res.status).toBe(200);
      expect(res.body).toEqual({ status: 'ok' });
    });
  });

  describe('Project CRUD', () => {
    describe('POST /api/projects', () => {
      it('creates a project and returns 201', async () => {
        const res = await request(app)
          .post('/api/projects')
          .send({ name: 'New Project', description: 'Desc' });

        expect(res.status).toBe(201);
        expect(res.body).toHaveProperty('id');
        expect(res.body.name).toBe('New Project');
        expect(res.body.description).toBe('Desc');
        expect(res.body.tasks).toEqual([]);
      });

      it('returns 400 for missing name', async () => {
        const res = await request(app)
          .post('/api/projects')
          .send({ description: 'No name' });

        expect(res.status).toBe(400);
        expect(res.body).toHaveProperty('error');
        expect(res.body).toHaveProperty('message');
      });

      it('returns 400 for empty name', async () => {
        const res = await request(app)
          .post('/api/projects')
          .send({ name: '' });

        expect(res.status).toBe(400);
      });

      it('returns 400 for wrong-typed name (number)', async () => {
        const res = await request(app)
          .post('/api/projects')
          .send({ name: 123 });

        expect(res.status).toBe(400);
        expect(res.body).toHaveProperty('error');
        expect(res.body).toHaveProperty('message');
      });

      it('returns 400 for malformed JSON body', async () => {
        const res = await request(app)
          .post('/api/projects')
          .set('Content-Type', 'application/json')
          .send('{ invalid json }');

        expect(res.status).toBe(400);
        expect(res.body).toHaveProperty('error');
        expect(res.body).toHaveProperty('message');
      });

      it('does not include description key when not supplied', async () => {
        const res = await request(app)
          .post('/api/projects')
          .send({ name: 'NoDesc' });

        expect(res.status).toBe(201);
        expect(res.body).not.toHaveProperty('description');
      });
    });

    describe('GET /api/projects', () => {
      it('returns empty array initially', async () => {
        const res = await request(app).get('/api/projects');

        expect(res.status).toBe(200);
        expect(res.body).toEqual([]);
      });

      it('returns all created projects', async () => {
        await request(app).post('/api/projects').send({ name: 'P1' });
        await request(app).post('/api/projects').send({ name: 'P2' });

        const res = await request(app).get('/api/projects');

        expect(res.status).toBe(200);
        expect(res.body).toHaveLength(2);
      });

      it('does not include description key when project was created without one', async () => {
        await request(app).post('/api/projects').send({ name: 'NoDesc' });

        const res = await request(app).get('/api/projects');

        expect(res.status).toBe(200);
        expect(res.body[0]).not.toHaveProperty('description');
      });
    });

    describe('GET /api/projects/:projectId', () => {
      it('returns the project by id', async () => {
        const created = await request(app)
          .post('/api/projects')
          .send({ name: 'FindMe' });

        const res = await request(app).get(`/api/projects/${created.body.id}`);

        expect(res.status).toBe(200);
        expect(res.body.name).toBe('FindMe');
      });

      it('returns 404 for non-existent project', async () => {
        const res = await request(app).get('/api/projects/nonexistent');

        expect(res.status).toBe(404);
        expect(res.body).toHaveProperty('error');
        expect(res.body).toHaveProperty('message');
      });
    });

    describe('PUT /api/projects/:projectId', () => {
      it('updates the project', async () => {
        const created = await request(app)
          .post('/api/projects')
          .send({ name: 'OldName' });

        const res = await request(app)
          .put(`/api/projects/${created.body.id}`)
          .send({ name: 'NewName' });

        expect(res.status).toBe(200);
        expect(res.body.name).toBe('NewName');
      });

      it('returns 404 for non-existent project', async () => {
        const res = await request(app)
          .put('/api/projects/nonexistent')
          .send({ name: 'X' });

        expect(res.status).toBe(404);
      });

      it('returns 400 for empty update body', async () => {
        const created = await request(app)
          .post('/api/projects')
          .send({ name: 'Test' });

        const res = await request(app)
          .put(`/api/projects/${created.body.id}`)
          .send({});

        expect(res.status).toBe(400);
      });
    });

    describe('DELETE /api/projects/:projectId', () => {
      it('deletes the project and returns 204', async () => {
        const created = await request(app)
          .post('/api/projects')
          .send({ name: 'ToDelete' });

        const res = await request(app).delete(`/api/projects/${created.body.id}`);

        expect(res.status).toBe(204);

        const check = await request(app).get(`/api/projects/${created.body.id}`);
        expect(check.status).toBe(404);
      });

      it('returns 404 for non-existent project', async () => {
        const res = await request(app).delete('/api/projects/nonexistent');

        expect(res.status).toBe(404);
      });
    });
  });

  describe('Task CRUD', () => {
    let projectId: string;

    beforeEach(async () => {
      const res = await request(app)
        .post('/api/projects')
        .send({ name: 'TaskHost' });
      projectId = res.body.id;
    });

    describe('POST /api/projects/:projectId/tasks', () => {
      it('creates a task and returns 201', async () => {
        const res = await request(app)
          .post(`/api/projects/${projectId}/tasks`)
          .send({ title: 'New Task', description: 'Task desc' });

        expect(res.status).toBe(201);
        expect(res.body).toHaveProperty('id');
        expect(res.body.title).toBe('New Task');
        expect(res.body.description).toBe('Task desc');
        expect(res.body.completed).toBe(false);
      });

      it('returns 400 for missing title', async () => {
        const res = await request(app)
          .post(`/api/projects/${projectId}/tasks`)
          .send({ description: 'No title' });

        expect(res.status).toBe(400);
      });

      it('returns 404 for non-existent project', async () => {
        const res = await request(app)
          .post('/api/projects/nonexistent/tasks')
          .send({ title: 'Orphan' });

        expect(res.status).toBe(404);
      });
    });

    describe('GET /api/projects/:projectId/tasks', () => {
      it('returns empty array initially', async () => {
        const res = await request(app).get(`/api/projects/${projectId}/tasks`);

        expect(res.status).toBe(200);
        expect(res.body).toEqual([]);
      });

      it('returns all tasks for the project', async () => {
        await request(app)
          .post(`/api/projects/${projectId}/tasks`)
          .send({ title: 'T1' });
        await request(app)
          .post(`/api/projects/${projectId}/tasks`)
          .send({ title: 'T2' });

        const res = await request(app).get(`/api/projects/${projectId}/tasks`);

        expect(res.status).toBe(200);
        expect(res.body).toHaveLength(2);
      });

      it('returns 404 for non-existent project', async () => {
        const res = await request(app).get('/api/projects/nonexistent/tasks');

        expect(res.status).toBe(404);
      });
    });

    describe('GET /api/projects/:projectId/tasks/:taskId', () => {
      it('returns the task by id', async () => {
        const created = await request(app)
          .post(`/api/projects/${projectId}/tasks`)
          .send({ title: 'FindTask' });

        const res = await request(app).get(
          `/api/projects/${projectId}/tasks/${created.body.id}`
        );

        expect(res.status).toBe(200);
        expect(res.body.title).toBe('FindTask');
      });

      it('returns 404 for non-existent task', async () => {
        const res = await request(app).get(
          `/api/projects/${projectId}/tasks/nonexistent`
        );

        expect(res.status).toBe(404);
      });

      it('returns 404 for non-existent project', async () => {
        const res = await request(app).get(
          '/api/projects/nonexistent/tasks/nonexistent'
        );

        expect(res.status).toBe(404);
      });

      it('returns 404 when task belongs to a different project', async () => {
        // Create project A and task in it
        const projectA = await request(app)
          .post('/api/projects')
          .send({ name: 'Project A' });
        const task = await request(app)
          .post(`/api/projects/${projectA.body.id}/tasks`)
          .send({ title: 'Task in A' });

        // Create project B
        const projectB = await request(app)
          .post('/api/projects')
          .send({ name: 'Project B' });

        // Try to access task from project A via project B
        const res = await request(app).get(
          `/api/projects/${projectB.body.id}/tasks/${task.body.id}`
        );

        expect(res.status).toBe(404);
      });
    });

    describe('PUT /api/projects/:projectId/tasks/:taskId', () => {
      it('updates the task', async () => {
        const created = await request(app)
          .post(`/api/projects/${projectId}/tasks`)
          .send({ title: 'OldTitle' });

        const res = await request(app)
          .put(`/api/projects/${projectId}/tasks/${created.body.id}`)
          .send({ title: 'NewTitle', completed: true });

        expect(res.status).toBe(200);
        expect(res.body.title).toBe('NewTitle');
        expect(res.body.completed).toBe(true);
      });

      it('returns 400 for wrong-typed completed field (string)', async () => {
        const created = await request(app)
          .post(`/api/projects/${projectId}/tasks`)
          .send({ title: 'TestTask' });

        const res = await request(app)
          .put(`/api/projects/${projectId}/tasks/${created.body.id}`)
          .send({ completed: 'yes' });

        expect(res.status).toBe(400);
        expect(res.body).toHaveProperty('error');
        expect(res.body).toHaveProperty('message');
      });

      it('returns 404 for non-existent task', async () => {
        const res = await request(app)
          .put(`/api/projects/${projectId}/tasks/nonexistent`)
          .send({ title: 'X' });

        expect(res.status).toBe(404);
      });

      it('returns 400 for empty update body', async () => {
        const created = await request(app)
          .post(`/api/projects/${projectId}/tasks`)
          .send({ title: 'Test' });

        const res = await request(app)
          .put(`/api/projects/${projectId}/tasks/${created.body.id}`)
          .send({});

        expect(res.status).toBe(400);
      });
    });

    describe('DELETE /api/projects/:projectId/tasks/:taskId', () => {
      it('deletes the task and returns 204', async () => {
        const created = await request(app)
          .post(`/api/projects/${projectId}/tasks`)
          .send({ title: 'ToDelete' });

        const res = await request(app).delete(
          `/api/projects/${projectId}/tasks/${created.body.id}`
        );

        expect(res.status).toBe(204);

        const check = await request(app).get(
          `/api/projects/${projectId}/tasks/${created.body.id}`
        );
        expect(check.status).toBe(404);
      });

      it('returns 404 for non-existent task', async () => {
        const res = await request(app).delete(
          `/api/projects/${projectId}/tasks/nonexistent`
        );

        expect(res.status).toBe(404);
      });

      it('returns 404 for non-existent project', async () => {
        const res = await request(app).delete(
          '/api/projects/nonexistent/tasks/nonexistent'
        );

        expect(res.status).toBe(404);
        expect(res.body).toHaveProperty('error');
        expect(res.body).toHaveProperty('message');
      });
    });
  });

  describe('Task Lifecycle', () => {
    let projectId: string;

    beforeEach(async () => {
      const project = await request(app)
        .post('/api/projects')
        .send({ name: 'Lifecycle Project' });
      projectId = project.body.id;
    });

    it('GET /api/projects/:projectId/tasks/:taskId returns 200 with the correct task', async () => {
      const created = await request(app)
        .post(`/api/projects/${projectId}/tasks`)
        .send({ title: 'Lifecycle Task', description: 'Original description' });

      expect(created.status).toBe(201);

      const res = await request(app).get(
        `/api/projects/${projectId}/tasks/${created.body.id}`
      );

      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        id: created.body.id,
        title: 'Lifecycle Task',
        description: 'Original description',
        completed: false,
      });
    });

    it('PUT /api/projects/:projectId/tasks/:taskId returns 200 with the updated fields', async () => {
      const created = await request(app)
        .post(`/api/projects/${projectId}/tasks`)
        .send({ title: 'Before' });

      const res = await request(app)
        .put(`/api/projects/${projectId}/tasks/${created.body.id}`)
        .send({
          title: 'After',
          description: 'Updated description',
          completed: true,
        });

      expect(res.status).toBe(200);
      expect(res.body.id).toBe(created.body.id);
      expect(res.body.title).toBe('After');
      expect(res.body.description).toBe('Updated description');
      expect(res.body.completed).toBe(true);

      // The update must be persisted, not just echoed back.
      const persisted = await request(app).get(
        `/api/projects/${projectId}/tasks/${created.body.id}`
      );
      expect(persisted.status).toBe(200);
      expect(persisted.body.title).toBe('After');
      expect(persisted.body.completed).toBe(true);
    });
  });

  describe('Error Scenarios', () => {
    let projectId: string;

    beforeEach(async () => {
      const project = await request(app)
        .post('/api/projects')
        .send({ name: 'Error Scenario Project' });
      projectId = project.body.id;
    });

    it('POST /api/projects/:projectId/tasks with an invalid body returns 400', async () => {
      const res = await request(app)
        .post(`/api/projects/${projectId}/tasks`)
        .send({ description: 'Missing title' });

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error');
      expect(res.body).toHaveProperty('message');
    });

    it('GET /api/projects/:projectId/tasks/:taskId with a non-existent taskId returns 404', async () => {
      const res = await request(app).get(
        `/api/projects/${projectId}/tasks/non-existent-task-id`
      );

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty('error');
      expect(res.body).toHaveProperty('message');
    });

    it('PUT /api/projects/:projectId/tasks/:taskId with a non-existent taskId returns 404', async () => {
      const res = await request(app)
        .put(`/api/projects/${projectId}/tasks/non-existent-task-id`)
        .send({ title: 'Ghost' });

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty('error');
      expect(res.body).toHaveProperty('message');
    });

    it('PUT /api/projects/:projectId with a non-existent projectId returns 404', async () => {
      const res = await request(app)
        .put('/api/projects/non-existent-id')
        .send({ name: 'Ghost Project' });

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty('error');
      expect(res.body).toHaveProperty('message');
    });

    it('DELETE /api/projects/:projectId with a non-existent projectId returns 404', async () => {
      const res = await request(app).delete('/api/projects/non-existent-id');

      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty('error');
      expect(res.body).toHaveProperty('message');
    });

    it('PUT /api/projects/:projectId with an invalid body returns 400', async () => {
      const res = await request(app)
        .put(`/api/projects/${projectId}`)
        .send({ name: 42 });

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error');
      expect(res.body).toHaveProperty('message');
    });
  });

  describe('Cross-project isolation', () => {
    it('tasks in one project are not visible in another', async () => {
      const p1 = await request(app)
        .post('/api/projects')
        .send({ name: 'Project1' });
      const p2 = await request(app)
        .post('/api/projects')
        .send({ name: 'Project2' });

      await request(app)
        .post(`/api/projects/${p1.body.id}/tasks`)
        .send({ title: 'Task in P1' });

      const tasksP1 = await request(app).get(`/api/projects/${p1.body.id}/tasks`);
      const tasksP2 = await request(app).get(`/api/projects/${p2.body.id}/tasks`);

      expect(tasksP1.body).toHaveLength(1);
      expect(tasksP2.body).toHaveLength(0);
    });

    it('deleting a project removes its tasks', async () => {
      const project = await request(app)
        .post('/api/projects')
        .send({ name: 'CascadeDelete' });

      await request(app)
        .post(`/api/projects/${project.body.id}/tasks`)
        .send({ title: 'Will be deleted' });

      await request(app).delete(`/api/projects/${project.body.id}`);

      const check = await request(app).get(`/api/projects/${project.body.id}/tasks`);
      expect(check.status).toBe(404);
    });
  });

  describe('Unknown routes', () => {
    it('returns 404 for unmatched route', async () => {
      const res = await request(app).get('/api/unknown');

      expect(res.status).toBe(404);
    });

    it('returns 404 for unsupported method on existing path', async () => {
      const res = await request(app).patch('/api/projects');

      expect(res.status).toBe(404);
    });
  });
});