import { randomUUID } from 'node:crypto';
import type { Project, Task } from '../types/index.js';
import { NotFoundError } from '../errors/index.js';
import type {
  ProjectRepository,
  CreateProjectInput,
  UpdateProjectInput,
  CreateTaskInput,
  UpdateTaskInput,
} from './ProjectRepository.js';

/**
 * Creates a deep clone of a task to prevent external mutation.
 */
function cloneTask(task: Task): Task {
  const cloned: Task = {
    id: task.id,
    title: task.title,
    completed: task.completed,
  };
  if (task.description !== undefined) {
    cloned.description = task.description;
  }
  return cloned;
}

/**
 * Creates a deep clone of a project including its tasks.
 */
function cloneProject(project: Project): Project {
  const cloned: Project = {
    id: project.id,
    name: project.name,
    tasks: project.tasks.map(cloneTask),
  };
  if (project.description !== undefined) {
    cloned.description = project.description;
  }
  return cloned;
}

/**
 * In-memory implementation of the ProjectRepository interface.
 * Uses a Map for O(1) lookups by project ID.
 */
export class InMemoryRepository implements ProjectRepository {
  private readonly projects: Map<string, Project> = new Map();

  async createProject(data: CreateProjectInput): Promise<Project> {
    const project: Project = {
      id: randomUUID(),
      name: data.name,
      tasks: [],
    };
    if (data.description !== undefined) {
      project.description = data.description;
    }
    this.projects.set(project.id, project);
    return cloneProject(project);
  }

  async getAllProjects(): Promise<Project[]> {
    return Array.from(this.projects.values()).map(cloneProject);
  }

  async getProjectById(id: string): Promise<Project> {
    const project = this.projects.get(id);
    if (!project) {
      throw new NotFoundError(`Project with id '${id}' not found`);
    }
    return cloneProject(project);
  }

  async updateProject(id: string, data: UpdateProjectInput): Promise<Project> {
    const project = this.projects.get(id);
    if (!project) {
      throw new NotFoundError(`Project with id '${id}' not found`);
    }

    if ('name' in data && data.name !== undefined) {
      project.name = data.name;
    }
    if ('description' in data) {
      if (data.description === null) {
        delete project.description;
      } else if (data.description !== undefined) {
        project.description = data.description;
      }
    }

    return cloneProject(project);
  }

  async deleteProject(id: string): Promise<void> {
    if (!this.projects.has(id)) {
      throw new NotFoundError(`Project with id '${id}' not found`);
    }
    this.projects.delete(id);
  }

  async createTask(projectId: string, data: CreateTaskInput): Promise<Task> {
    const project = this.projects.get(projectId);
    if (!project) {
      throw new NotFoundError(`Project with id '${projectId}' not found`);
    }

    const task: Task = {
      id: randomUUID(),
      title: data.title,
      completed: false,
    };
    if (data.description !== undefined) {
      task.description = data.description;
    }
    project.tasks.push(task);
    return cloneTask(task);
  }

  async getTasksByProject(projectId: string): Promise<Task[]> {
    const project = this.projects.get(projectId);
    if (!project) {
      throw new NotFoundError(`Project with id '${projectId}' not found`);
    }
    return project.tasks.map(cloneTask);
  }

  async getTaskById(projectId: string, taskId: string): Promise<Task> {
    const project = this.projects.get(projectId);
    if (!project) {
      throw new NotFoundError(`Project with id '${projectId}' not found`);
    }

    const task = project.tasks.find((t) => t.id === taskId);
    if (!task) {
      throw new NotFoundError(`Task with id '${taskId}' not found in project '${projectId}'`);
    }
    return cloneTask(task);
  }

  async updateTask(
    projectId: string,
    taskId: string,
    data: UpdateTaskInput
  ): Promise<Task> {
    const project = this.projects.get(projectId);
    if (!project) {
      throw new NotFoundError(`Project with id '${projectId}' not found`);
    }

    const task = project.tasks.find((t) => t.id === taskId);
    if (!task) {
      throw new NotFoundError(`Task with id '${taskId}' not found in project '${projectId}'`);
    }

    if ('title' in data && data.title !== undefined) {
      task.title = data.title;
    }
    if ('description' in data) {
      if (data.description === null) {
        delete task.description;
      } else if (data.description !== undefined) {
        task.description = data.description;
      }
    }
    if ('completed' in data && data.completed !== undefined) {
      task.completed = data.completed;
    }

    return cloneTask(task);
  }

  async deleteTask(projectId: string, taskId: string): Promise<void> {
    const project = this.projects.get(projectId);
    if (!project) {
      throw new NotFoundError(`Project with id '${projectId}' not found`);
    }

    const taskIndex = project.tasks.findIndex((t) => t.id === taskId);
    if (taskIndex === -1) {
      throw new NotFoundError(`Task with id '${taskId}' not found in project '${projectId}'`);
    }

    project.tasks.splice(taskIndex, 1);
  }
}