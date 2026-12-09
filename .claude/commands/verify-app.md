---
description: Run the full verification suite (the Jest + supertest tests, serially) after any significant change, fix any failures, and report the result
---

Run the full verification suite for this project. Use this after any significant change.

Follow these steps in order:

1. Run `npm test -- --runInBand` to run the test suite serially. If npm cannot launch Jest (this happens on Windows when the project path contains `&`), run `node node_modules/jest/bin/jest.js --runInBand` instead.
2. The suite uses supertest and exercises every API endpoint directly. If all tests pass, the server and all endpoints are working correctly.
3. If any tests fail, fix the implementation, then run the suite again. Repeat until every test passes. Fix the code under `src/`, not the tests, unless a test is itself wrong — and if so, say why before changing it.
4. Report the result clearly, as one of:
   - **All tests passing, all endpoints verified** — with the suite and test counts.
   - **Specific failures that need addressing** — the test name, the file, and what went wrong for each one.
