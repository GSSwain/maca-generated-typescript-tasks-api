# Implementation Plan: TypeScript Express Tasks & Projects REST API

This plan outlines the creation of a greenfield Node.js project using TypeScript, Express 5.x, Zod, and Vitest. The project implements a RESTful API for managing Projects and Tasks using an in-memory repository pattern.

## 1. Project Initialization & Configuration

Establish the foundational environment, dependency management, and build configurations.

- [NEW] `package.json`: Define project metadata, `engines` (Node 26.15.1), `packageManager` (npm), and `scripts` (`dev`, `build`, `test`, `lint`). Include dependencies (`express`, `zod`, `uuid`) and devDependencies (`typescript`, `@types/node`, `@types/express`, `vitest`, `supertest`, `@types/supertest`, `tsx`).
- [NEW] `tsconfig.json`: Configure strict TypeScript settings using `module: "NodeNext"`, `moduleResolution: "NodeNext"`, `target: "ESNext"`, and `outDir: "dist"`.
- [NEW] `.gitignore`: Standard Node.js ignore patterns (`node_modules`, `dist`, `.env`, `*.log`).

## 2. Core Domain & Error Handling

Define the data structures, validation schemas, and a robust error-handling mechanism.

- [NEW] `src/types/index.ts`: Define TypeScript interfaces for `Project` and `Task`.
- [NEW] `src/schemas/index.ts`: Define Zod validation schemas for:
    - Project creation/update.
    - Task creation/update.
- [NEW] `src/errors/AppError.ts`: Create a custom `AppError` class extending `Error` that includes a `statusCode` property.
- [NEW] `src/errors/index.ts`: Export custom error types (e.g., `NotFoundError`, `ValidationError`).
- [NEW] `src/middleware/errorHandler.ts`: Implement an Express error-handling middleware to catch `AppError` and return structured JSON responses (e.g., `{ error: string, message: string }`).
- [NEW] `src/middleware/validate.ts`: Implement a middleware function that accepts a Zod schema and validates `req.body`, throwing a `ValidationError` if checks fail.

## 3. Data Layer (Repository Pattern)

Implement the in-memory storage logic to manage data persistence during the application lifecycle.

- [NEW] `src/repositories/InMemoryRepository.ts`: Create a class to manage the in-memory state. It will hold a `Map<string, Project>` where each `Project` contains an array of `Task` objects. It will provide methods for:
    - Project CRUD (create, get all, get by ID, update, delete).
    - Task CRUD (create within project, get all for project, get by ID, update, delete).

## 4. Business Logic (Controllers)

Implement the request handling logic, interacting with the repository and utilizing the error classes.

- [NEW] `src/controllers/ProjectController.ts`: Implement methods for handling project-related HTTP requests.
- [NEW] `src/controllers/TaskController.ts`: Implement methods for handling task-related HTTP requests, ensuring they are scoped to a specific `projectId`.

## 5. Routing & Application Setup

Connect the controllers to the Express application and define the API surface.

- [NEW] `src/routes/projectRoutes.ts`: Define Express router for `/api/projects` endpoints.
- [NEW] `src/routes/taskRoutes.ts`: Define Express router for `/api/projects/:projectId/tasks` endpoints.
- [NEW] `src/routes/index.ts`: Aggregate all routers into a single entry point for the API.
- [NEW] `src/app.ts`: Initialize the Express application, apply global middleware (JSON parsing, error handling), and mount the API routes.
- [NEW] `src/index.ts`: The application entry point that starts the HTTP server.

## 6. Automated Testing

Implement comprehensive tests to ensure API reliability and correctness.

- [NEW] `tests/unit/repository.test.ts`: Unit tests for `InMemoryRepository` to verify CRUD logic and data integrity.
- [NEW] `tests/integration/api.test.ts`: Integration tests using `supertest` to verify:
    - `GET /health` returns 200.
    - Full CRUD lifecycle for `/api/projects`.
    - Full CRUD lifecycle for `/api/projects/:projectId/tasks`.
    - Proper error responses (400 for invalid Zod schemas, 404 for missing resources).

## Summary of Files to be Created

| File Path | Description |
| :--- | :--- |
| `package.json` | Project configuration and scripts |
| `tsconfig.json` | TypeScript compiler configuration |
| `.gitignore` | Git ignore file |
| `src/types/index.ts` | Domain interfaces |
| `src/schemas/index.ts` | Zod validation schemas |
| `src/errors/AppError.ts` | Custom error class |
| `src/errors/index.ts` | Error type exports |
| `src/middleware/errorHandler.ts` | Global error middleware |
| `src/middleware/validate.ts` | Zod validation middleware |
| `src/repositories/InMemoryRepository.ts` | In-memory data store |
| `src/controllers/ProjectController.ts` | Project request handlers |
| `src/controllers/TaskController.ts` | Task request handlers |
| `src/routes/projectRoutes.ts` | Project route definitions |
| `src/routes/taskRoutes.ts` | Task route definitions |
| `src/routes/index.ts` | Main router aggregator |
| `src/app.ts` | Express app configuration |
| `src/index.ts` | Server entry point |
| `tests/unit/repository.test.ts` | Repository unit tests |
| `tests/integration/api.test.ts` | API integration tests |