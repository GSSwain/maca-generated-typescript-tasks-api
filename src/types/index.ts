/**
 * Represents a single task within a project.
 */
export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
}

/**
 * Represents a project containing zero or more tasks.
 */
export interface Project {
  id: string;
  name: string;
  description?: string;
  tasks: Task[];
}