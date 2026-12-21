# MACA-Generated TypeScript Express Tasks & Projects REST API

An unmodified TypeScript + Express + Zod + Vitest + Supertest REST API generated end-to-end **100% locally** by [MACA (Multi-Agent Coding Assistant)](https://github.com/GSSwain/multi-agent-coding-assistant) via Ollama (`--model local`, completed and approved with `qwen4:35b-a3b`) with zero cloud API calls.

## Prompt

```text
Build a TypeScript Express Tasks & Projects REST API with Node.js (using TypeScript, Express, Zod validation, in-memory repository, and Vitest + Supertest automated tests). Support CRUD endpoints for /api/projects and /api/projects/:projectId/tasks, a /health endpoint, structured error handling (400/404), npm scripts (build, test, start), and comprehensive unit and HTTP integration tests.
```

## Verification Results

- **Status:** `completed` & **Reviewer APPROVED** (`30` promoted files)
- **Type Check & Build:** `npm run build` (`tsc`) — **PASS**
- **Automated Tests:** `npm test` (`vitest run`) — **127 / 127 tests passed** across **7 test files** in `428ms` (0 failures, 0 skipped):
  - `tests/unit/repository.test.ts` (29 tests)
  - `tests/unit/projectController.test.ts` (7 tests)
  - `tests/unit/taskController.test.ts` (8 tests)
  - `tests/unit/errorHandler.test.ts` (11 tests)
  - `tests/unit/validate.test.ts` (6 tests)
  - `tests/unit/server.test.ts` (20 tests)
  - `tests/integration/api.test.ts` (46 HTTP integration tests via Supertest)

## Quick Start

```bash
npm install
npm run build
npm test
npm start
```

## API Endpoints

- `GET /health` — service health check
- `GET /api/projects`, `POST /api/projects`, `GET /api/projects/:projectId`, `PUT /api/projects/:projectId`, `DELETE /api/projects/:projectId`
- `GET /api/projects/:projectId/tasks`, `POST /api/projects/:projectId/tasks`, `GET /api/projects/:projectId/tasks/:taskId`, `PUT /api/projects/:projectId/tasks/:taskId`, `DELETE /api/projects/:projectId/tasks/:taskId`

## MACA Artifacts

All pipeline planning, specification, QA report, telemetry, and session artifacts are committed under [`.maca/`](.maca/) (see [MACA_GENERATION.md](MACA_GENERATION.md) for full configuration & verification metadata):

- [`.maca/build-a-typescript-expr-c7b6d0/plan.md`](.maca/build-a-typescript-expr-c7b6d0/plan.md)
- [`.maca/build-a-typescript-expr-c7b6d0/spec.md`](.maca/build-a-typescript-expr-c7b6d0/spec.md)
- [`.maca/build-a-typescript-expr-c7b6d0/test_report.md`](.maca/build-a-typescript-expr-c7b6d0/test_report.md)
- [`.maca/build-a-typescript-expr-c7b6d0/progress.md`](.maca/build-a-typescript-expr-c7b6d0/progress.md)
- [`.maca/build-a-typescript-expr-c7b6d0/task.json`](.maca/build-a-typescript-expr-c7b6d0/task.json) & [`research_trace.json`](.maca/build-a-typescript-expr-c7b6d0/research_trace.json)
- [`.maca/tasks.json`](.maca/tasks.json), [`.maca/traces.db`](.maca/traces.db), [`.maca/adk_sessions.db`](.maca/adk_sessions.db)
