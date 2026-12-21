# QA Automated Build & Test Report (Attempt 2)

- **Overall Verdict:** `PASSED`
- **Compiled:** `True` (`tsc --noEmit`)
- **Built:** `True` (`npm install --no-audit --no-fund --prefer-offline && tsc --noEmit`)
- **Tests Passed:** `True` (`npm test`)
- **Exit Code:** `0`
- **Tests Run:** `127` (failures=`0`, errors=`0`, skipped=`0`)
- **Timed Out:** `False`
- **Duration:** `4.09s`
- **Summary:** All 127 test(s) passed (skipped=0).

## Test Output (stdout)
```text
[1m[46m RUN [49m[22m [36mv3.2.1 [39m[90m/private/var/folders/9c/0bd698s961b3rn9t0t7yjqpm0000gn/T/maca-qa-sandbox-8dutxv6b[39m

 [32m✓[39m tests/unit/repository.test.ts [2m([22m[2m29 tests[22m[2m)[22m[32m 5[2mms[22m[39m
 [32m✓[39m tests/unit/projectController.test.ts [2m([22m[2m7 tests[22m[2m)[22m[32m 3[2mms[22m[39m
 [32m✓[39m tests/unit/taskController.test.ts [2m([22m[2m8 tests[22m[2m)[22m[32m 4[2mms[22m[39m
 [32m✓[39m tests/unit/validate.test.ts [2m([22m[2m6 tests[22m[2m)[22m[32m 27[2mms[22m[39m
 [32m✓[39m tests/unit/errorHandler.test.ts [2m([22m[2m11 tests[22m[2m)[22m[32m 33[2mms[22m[39m
 [32m✓[39m tests/unit/server.test.ts [2m([22m[2m20 tests[22m[2m)[22m[32m 77[2mms[22m[39m
 [32m✓[39m tests/integration/api.test.ts [2m([22m[2m46 tests[22m[2m)[22m[32m 125[2mms[22m[39m

[2m Test Files [22m [1m[32m7 passed[39m[22m[90m (7)[39m
[2m      Tests [22m [1m[32m127 passed[39m[22m[90m (127)[39m
[2m   Start at [22m 11:17:09
[2m   Duration [22m 401ms[2m (transform 255ms, setup 0ms, collect 601ms, tests 274ms, environment 1ms, prepare 252ms)[22m
```

## Diagnostics (stderr)
```text
    at runSuite [90m(file:///private/var/folders/9c/0bd698s961b3rn9t0t7yjqpm0000gn/T/maca-qa-sandbox-8dutxv6b/[39mnode_modules/[4m@vitest/runner[24m/dist/chunk-hooks.js:1718:8[90m)[39m {
  statusCode: [33m-1[39m
}

[90mstderr[2m | tests/unit/errorHandler.test.ts[2m > [22m[2merrorHandler middleware[2m > [22m[2mfalls back to 500 for error with invalid status property
[22m[39m[unhandled error] Error: Bad status
    at [90m/private/var/folders/9c/0bd698s961b3rn9t0t7yjqpm0000gn/T/maca-qa-sandbox-8dutxv6b/[39mtests/unit/errorHandler.test.ts:123:19
    at [90mfile:///private/var/folders/9c/0bd698s961b3rn9t0t7yjqpm0000gn/T/maca-qa-sandbox-8dutxv6b/[39mnode_modules/[4m@vitest/runner[24m/dist/chunk-hooks.js:154:11
    at [90mfile:///private/var/folders/9c/0bd698s961b3rn9t0t7yjqpm0000gn/T/maca-qa-sandbox-8dutxv6b/[39mnode_modules/[4m@vitest/runner[24m/dist/chunk-hooks.js:751:26
    at [90mfile:///private/var/folders/9c/0bd698s961b3rn9t0t7yjqpm0000gn/T/maca-qa-sandbox-8dutxv6b/[39mnode_modules/[4m@vitest/runner[24m/dist/chunk-hooks.js:1886:20
    at new Promise (<anonymous>)
    at runWithTimeout [90m(file:///private/var/folders/9c/0bd698s961b3rn9t0t7yjqpm0000gn/T/maca-qa-sandbox-8dutxv6b/[39mnode_modules/[4m@vitest/runner[24m/dist/chunk-hooks.js:1852:10[90m)[39m
    at runTest [90m(file:///private/var/folders/9c/0bd698s961b3rn9t0t7yjqpm0000gn/T/maca-qa-sandbox-8dutxv6b/[39mnode_modules/[4m@vitest/runner[24m/dist/chunk-hooks.js:1563:12[90m)[39m
[90m    at processTicksAndRejections (node:internal/process/task_queues:104:5)[39m
    at runSuite [90m(file:///private/var/folders/9c/0bd698s961b3rn9t0t7yjqpm0000gn/T/maca-qa-sandbox-8dutxv6b/[39mnode_modules/[4m@vitest/runner[24m/dist/chunk-hooks.js:1718:8[90m)[39m
    at runSuite [90m(file:///private/var/folders/9c/0bd698s961b3rn9t0t7yjqpm0000gn/T/maca-qa-sandbox-8dutxv6b/[39mnode_modules/[4m@vitest/runner[24m/dist/chunk-hooks.js:1718:8[90m)[39m {
  status: [33m999[39m
}

[90mstderr[2m | tests/unit/errorHandler.test.ts[2m > [22m[2merrorHandler middleware[2m > [22m[2mfalls back to 500 for error with non-integer status property
[22m[39m[unhandled error] Error: Float status
    at [90m/private/var/folders/9c/0bd698s961b3rn9t0t7yjqpm0000gn/T/maca-qa-sandbox-8dutxv6b/[39mtests/unit/errorHandler.test.ts:138:19
    at [90mfile:///private/var/folders/9c/0bd698s961b3rn9t0t7yjqpm0000gn/T/maca-qa-sandbox-8dutxv6b/[39mnode_modules/[4m@vitest/runner[24m/dist/chunk-hooks.js:154:11
    at [90mfile:///private/var/folders/9c/0bd698s961b3rn9t0t7yjqpm0000gn/T/maca-qa-sandbox-8dutxv6b/[39mnode_modules/[4m@vitest/runner[24m/dist/chunk-hooks.js:751:26
    at [90mfile:///private/var/folders/9c/0bd698s961b3rn9t0t7yjqpm0000gn/T/maca-qa-sandbox-8dutxv6b/[39mnode_modules/[4m@vitest/runner[24m/dist/chunk-hooks.js:1886:20
    at new Promise (<anonymous>)
    at runWithTimeout [90m(file:///private/var/folders/9c/0bd698s961b3rn9t0t7yjqpm0000gn/T/maca-qa-sandbox-8dutxv6b/[39mnode_modules/[4m@vitest/runner[24m/dist/chunk-hooks.js:1852:10[90m)[39m
    at runTest [90m(file:///private/var/folders/9c/0bd698s961b3rn9t0t7yjqpm0000gn/T/maca-qa-sandbox-8dutxv6b/[39mnode_modules/[4m@vitest/runner[24m/dist/chunk-hooks.js:1563:12[90m)[39m
[90m    at processTicksAndRejections (node:internal/process/task_queues:104:5)[39m
    at runSuite [90m(file:///private/var/folders/9c/0bd698s961b3rn9t0t7yjqpm0000gn/T/maca-qa-sandbox-8dutxv6b/[39mnode_modules/[4m@vitest/runner[24m/dist/chunk-hooks.js:1718:8[90m)[39m
    at runSuite [90m(file:///private/var/folders/9c/0bd698s961b3rn9t0t7yjqpm0000gn/T/maca-qa-sandbox-8dutxv6b/[39mnode_modules/[4m@vitest/runner[24m/dist/chunk-hooks.js:1718:8[90m)[39m {
  status: [33m404.5[39m
}

[90mstderr[2m | tests/unit/errorHandler.test.ts[2m > [22m[2merrorHandler middleware[2m > [22m[2mfalls back to 500 for error with status but no message property
[22m[39m[unhandled error] { status: [33m404[39m }
```
