# Technical Specification: TypeScript Express Tasks & Projects REST API

This document specifies the implementation of a RESTful API for managing Projects and Tasks. The system uses a layered architecture: Routing $\rightarrow$ Controllers $\rightarrow$ Repository, with Zod for schema validation and a centralized error-handling middleware.

## Public Interfaces & Integration Contracts

### 1. Domain Models (`src/types/index.ts`)
- `interface Task`: `{ id: string; title: string; description?: string; completed: boolean; }`
- `interface Project`: `{ id: string; name: string; description?: string; tasks: Task[]; }`

### 2. Repository Interface (`src/repositories/InMemoryRepository.ts`)
The `InMemoryRepository` class provides the following asynchronous methods:
- `createProject(data: { name: string; description?: string }): Promise<Project>`
- `getAllProjects(): Promise<Project[]>`
- `getProjectById(id: string): Promise<Project>`
- `updateProject(id: string, data: { name?: string; description?: string }): Promise<Project>`
- `deleteProject(id: string): Promise<void>`
- `createTask(projectId: string, data: { title: string; description?: string }): Promise<Task>`
- `getTasksByProject(projectId: string): Promise<Task[]>`
- `getTaskById(projectId: string, taskId: string): Promise<Task>`
- `updateTask(projectId: string, taskId: string, data: { title?: string; description?: string; completed?: boolean }): Promise<Task>`
- `deleteTask(projectId: string, taskId: string): Promise<void>`

### 3. Error Handling (`src/errors/index.ts`)
- `class AppError extends Error`: Includes `statusCode: number`.
- `class NotFoundError extends AppError`: `statusCode` defaults to `404`.
- `class ValidationError extends AppError`: `statusCode` defaults to `400`.

### 4. Middleware Signatures
- `validate(schema: ZodSchema): RequestHandler`: Validates `req.body` against the provided Zod schema; throws `ValidationError` on failure.
- `errorHandler(err: Error, req: Request, res: Response, next: NextFunction): void`: Catches all errors, specifically handling `AppError` to return structured JSON: `{ error: string, message: string }`.

---

## Implementation Tasks

### Phase 1: Environment & Scaffolding
- **T1**: Project Initialization [COMPLEXITY: SIMPLE] [DEPENDS: none] [FILES: package.json, tsconfig.json, .gitignore]
  Create `package.json` with `type: "module"`, `engines: { "node": "26.15.1" }`, and scripts (`dev`, `build`, `test`, `lint`). Configure `tsconfig.json` with `module: "NodeNext"`, `moduleResolution: "NodeNext"`, `target: "ESNext"`, and `strict: true`.
- **T2**: Domain Types & Schemas [COMPLEXITY: SIMPLE] [DEPENDS: T1] [FILES: src/types/index.ts, src/schemas/index.ts]
  Define `Project` and `Task` interfaces. Implement Zod schemas for `CreateProject`, `UpdateProject`, `CreateTask`, and `UpdateTask`.

### Phase 2: Error Handling & Middleware
- **T3**: Custom Error Classes [COMPLEXITY: SIMPLE] [DEPENDS: T2] [FILES: src/errors/AppError.ts, src/errors/index.ts]
  Implement `AppError`, `NotFoundError`, and `ValidationError` classes.
- **T4**: Validation Middleware [COMPLEXITY: SIMPLE] [DEPENDS: T3] [FILES: src/middleware/validate.ts]
  Implement the Zod validation middleware that parses `req.body` and throws `ValidationError`.
- **T5**: Global Error Handler [COMPLEXITY: SIMPLE] [DEPENDS: T4] [FILES: src/middleware/errorHandler.ts]
  Implement the Express error middleware to format `AppError` responses as JSON.

### Phase 3: Data Layer
- **T6**: In-Memory Repository [COMPLEXITY: MEDIUM] [DEPENDS: T2] [FILES: src/repositories/InMemoryRepository.ts]
  Implement `InMemoryRepository` using a `Map<string, Project>` to manage state and provide all CRUD methods defined in the Public Interfaces.
- **T7**: Repository Unit Tests [COMPLEXITY: SIMPLE] [DEPENDS: T6] [FILES: tests/unit/repository.test.ts]
  Write Vitest tests to verify all CRUD operations, including edge cases like updating non-existent projects or tasks.

### Phase 4: Controllers & Routing
- **T8**: Project Controller [COMPLEXITY: MEDIUM] [DEPENDS: T6, T3] [FILES: src/controllers/ProjectController.ts]
  Implement `ProjectController` methods to interact with the repository and throw `NotFoundError` when resources are missing.
- **T9**: Task Controller [COMPLEXITY: MEDIUM] [DEPENDS: T6, T3] [FILES: src/controllers/TaskController.ts]
  Implement `TaskController` methods, ensuring all task operations are scoped to a valid `projectId`.
- **T10**: API Routing [COMPLEXITY: SIMPLE] [DEPENDS: T8, T9, T4] [FILES: src/routes/projectRoutes.ts, src/routes/taskRoutes.ts, src/routes/index.ts]
  Define Express routers for projects and tasks, applying the `validate` middleware to POST/PUT routes.
- **T11**: Application Setup [COMPLEXITY: SIMPLE] [DEPENDS: T10, T5] [FILES: src/app.ts, src/index.ts]
  Initialize the Express app, mount the main router, apply `express.json()`, and attach the `errorHandler`.

### Phase 5: Integration Testing
- **T12**: API Integration Tests [COMPLEXITY: SIMPLE] [DEPENDS: T11] [FILES: tests/integration/api.test.ts]
  Use `supertest` to verify the full lifecycle of projects and tasks, the `/health` endpoint, and correct HTTP status codes for validation and 404 errors.

---

## Automated Testing Specification

### Unit Tests (`tests/unit/`)
- **Repository Tests**:
    - Verify `createProject` generates a unique ID.
    - Verify `getProjectById` returns the correct object or throws/returns null (handled by controller).
    - Verify `createTask` correctly appends a task to the specific project's `tasks` array.
    - Verify `deleteProject` removes the project and all its associated tasks.

### Integration Tests (`tests/integration/`)
- **Health Check**: `GET /health` $\rightarrow$ `200 OK`.
- **Project Lifecycle**:
    - `POST /api/projects` $\rightarrow$ `201 Created`.
    - `GET /api/projects` $\rightarrow$ `200 OK` (list contains created project).
    - `PUT /api/projects/:id` $\rightarrow$ `200 OK`.
    - `DELETE /api/projects/:id` $\rightarrow$ `204 No Content` or `200 OK`.
- **Task Lifecycle**:
    - `POST /api/projects/:projectId/tasks` $\rightarrow$ `201 Created`.
    - `GET /api/projects/:projectId/tasks` $\rightarrow$ `200 OK`.
    - `GET /api/projects/:projectId/tasks/:taskId` $\rightarrow$ `200 OK`.
    - `PUT /api/projects/:projectId/tasks/:taskId` $\rightarrow$ `200 OK`.
- **Error Scenarios**:
    - `POST /api/projects` (invalid body) $\rightarrow$ `400 Bad Request`.
    - `GET /api/projects/non-existent-id` $\rightarrow$ `404 Not Found`.
    - `POST /api/projects/non-existent-id/tasks` $\rightarrow$ `404 Not Found`.