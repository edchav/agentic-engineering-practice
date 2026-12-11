# Contributing to Taskr API

Thanks for working on Taskr. This guide covers how to get a development environment running, how we write commits, how to run the tests, and what must be true before you commit. For architecture and layering rules, see [CLAUDE.md](CLAUDE.md).

## Setting up from scratch

### Prerequisites

- **Node.js 18 or newer.** `npm run dev` uses `node --watch`, which needs Node 18+.
- **npm**, which ships with Node.
- **Git**.
- A **POSIX shell** (Git Bash, WSL, macOS or Linux terminal) if you want to use `npm run db:reset`, which calls `rm`.

No external database is needed. Taskr uses SQLite through `better-sqlite3`, which is installed with the other dependencies.

### Steps

```bash
git clone <repository-url>
cd agentic-engineering-practice
npm install
npm run db:seed
npm run dev
```

1. `npm install` installs Express, `better-sqlite3`, Jest and supertest.
2. `npm run db:seed` creates `taskr.db` with the schema and sample data (5 users, 3 projects, 20 tasks, 15 comments, 8 tags). It does nothing if users already exist.
3. `npm run dev` starts the server with file watching on port 3000. Open `http://localhost:3000/health` to confirm it is running.

To start over with a clean database, run `npm run db:reset`.

### Environment variables

All are optional.

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `3000` | Port the server listens on |
| `DB_PATH` | `taskr.db` | SQLite database file |
| `API_KEY` | `dev-key` | Key checked by the `x-api-key` header on `DELETE /users/:id` and `DELETE /projects/:id` |
| `NODE_ENV` | unset | Set to `test` to use an in-memory database (the tests do this themselves) |

`taskr.db`, its `-wal` and `-shm` files, and `node_modules/` are git-ignored. Do not commit them.

### Where code goes

Dependencies point one way: **routes → services → queries**.

```
src/
  routes/        parse the request, call one service function, send the response
  services/      validation, business rules, error mapping, side effects
  db/queries/    the only place SQL lives
  db/schema.js   the only copy of the schema
  middleware/    auth, request logging, error handling
  utils/         constants, validation, pagination, http-error
tests/           <resource>.test.js
```

File names are kebab-case, and a resource uses the same plural file name in every layer (`routes/tasks.js`, `services/tasks.js`, `db/queries/tasks.js`). The "never do these things" list in [CLAUDE.md](CLAUDE.md) is binding. If a change cannot be made cleanly within those rules, raise it before working around them.

When adding a route, also read `.claude/context/api-conventions.md`.

## Commit messages

We use [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>: <short description>
```

Use the imperative mood, lowercase after the colon, with no trailing period. The types in use are:

| Type | Use for |
|---|---|
| `feat` | A new feature or endpoint |
| `fix` | A bug fix |
| `refactor` | Restructuring code without changing behaviour |
| `test` | Adding or changing tests |
| `docs` | Documentation, including JSDoc and markdown files |
| `chore` | Tooling, config and other housekeeping |

Examples from this repository's history:

```
refactor: extract tasks into routes, service and queries
test: rename test files to <resource>.test.js
docs: add JSDoc to exported functions in src/utils
chore: add verify-app command and verification guidance
```

Keep each commit to one logical change. Some behaviour listed under "Known behaviour gaps" in [CLAUDE.md](CLAUDE.md) is pinned by tests, so changing it is a `feat` or `fix`, not a `refactor`.

The `/commit-push-pr` command commits what is already staged using this format, pushes the current branch and opens a pull request. It only commits staged files.

## Running the tests

Tests use Jest and supertest against an in-memory SQLite database. They need no seeding, no running server and no environment variables.

```bash
npm test                 # run the whole suite
npm run test:watch       # re-run on file changes
```

Run a single file or a single test:

```bash
npx jest tests/tasks.test.js
npx jest tests/users.test.js -t "returns 409 when email already exists"
```

### What a passing run looks like

The run ends with a summary in which every suite and test passes and nothing fails:

```
Test Suites: 7 passed, 7 total
Tests:       108 passed, 108 total
Snapshots:   0 total
```

The counts above are from the current suite and will grow as tests are added. What matters is that no line reports `failed`, and that `npm test` exits with code 0.

Two things look alarming but are normal:

- **Request log lines** such as `DELETE /tasks/161` appear in the output because the request logger runs during tests.
- **`console.error` output with a stack trace**, for example `FOREIGN KEY constraint failed`. Some tests deliberately trigger error paths (deleting a record that is still referenced returns a 500), so the error handler logs them. A suite is only failing if Jest marks it `FAIL` or the summary shows failed tests.

### Writing tests

- Name files `tests/<resource>.test.js`. Jest only picks up `tests/*.test.js`, so any other name silently will not run.
- Set `process.env.NODE_ENV = 'test'` **before** requiring the app.
- Call `createSchema(db)` in `beforeAll` and delete all rows in `beforeEach`, child tables first.
- Cover the happy path and at least two error cases for each endpoint.
- Write descriptions as plain-English behaviour, such as `returns 404 when the task does not exist`.

The full rules and a template are in `.claude/context/testing-standards.md`.

## Verifying your work with `/verify-app`

`/verify-app` is a project command (see `.claude/commands/verify-app.md`) that runs the full verification suite and reports the result. It:

1. Runs `npm test -- --runInBand`, which runs the suite serially.
2. If any tests fail, fixes the implementation under `src/` (not the tests, unless a test is itself wrong, in which case it says why first) and runs the suite again until everything passes.
3. Reports either **all tests passing, all endpoints verified** with the suite and test counts, or the specific failures that still need attention, with test name, file and cause.

**When to run it:** after any significant change, and before committing. That means new or changed endpoints, anything in `services/` or `db/queries/`, schema changes, middleware changes, and refactors that move code between layers. You can skip it for changes that cannot affect behaviour, such as editing a markdown file, but run `npm test` if you are unsure.

**Windows note:** if npm cannot launch Jest because the project path contains an `&`, run Jest directly:

```bash
node node_modules/jest/bin/jest.js --runInBand
```

## Never commit with failing tests

**Do not commit if any test is failing.** No exceptions for "unrelated" failures or "I'll fix it in the next commit".

Before every commit:

1. Run `/verify-app` (or `npm test -- --runInBand`) and confirm that the summary shows no failed tests.
2. If something fails, fix the code and re-run. Do not delete, skip or weaken a test just to get a green run. If a test is wrong, fix it and explain why in the commit message or pull request.
3. Only then commit, using the message format above.

If a failure exists on a clean checkout before your change, say so rather than committing on top of it.
