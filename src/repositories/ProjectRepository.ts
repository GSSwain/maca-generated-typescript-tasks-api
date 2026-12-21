import type { Project, Task } from '../types/index.js';

export interface CreateProjectInput {
  name: string;
  description?: string;
}

export interface UpdateProjectInput {
  name?: string;
  description?: string | null;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string | null;
  completed?: boolean;
}

/**
 * Repository interface for managing projects and tasks.
 */
export interface ProjectRepository {
  createProject(data: CreateProjectInput): Promise<Project>;
  getAllProjects(): Promise<Project[]>;
  getProjectById(id: string): Promise<Project>;
  updateProject(id: string, data: UpdateProjectInput): Promise<Project>;
  deleteProject(id: string): Promise<void>;
  createTask(projectId: string, data: CreateTaskInput): Promise<Task>;
  getTasksByProject(projectId: string): Promise<Task[]>;
  getTaskById(projectId: string, taskId: string): Promise<Task>;
  updateTask(projectId: string, taskId: string, data: UpdateTaskInput): Promise<Task>;
  deleteTask(projectId: string, taskId: string): Promise<void>;
}