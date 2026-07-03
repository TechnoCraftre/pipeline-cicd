# CI/CD Pipeline Demo

A small, fully working Node.js/Express API wired up to a complete **GitHub Actions CI/CD pipeline**: lint → test (matrix) → Docker build & push → gated deploy. Built as a clean, ready-to-run reference for setting up real-world CI/CD on GitHub.

![CI/CD Pipeline](https://github.com/OWNER/REPO/actions/workflows/ci-cd.yml/badge.svg)

## What it does

- Exposes a tiny REST API (`/health`, `/`, `/api/add`) — just enough surface area to demonstrate a real pipeline without unnecessary complexity.
- On every **push / pull request**, GitHub Actions automatically:
  1. **Lints** the code with ESLint
  2. **Tests** it with Jest + Supertest across Node 18 / 20 / 22 (matrix build), and uploads a coverage report
  3. **Builds** a multi-stage, non-root Docker image and **pushes** it to GitHub Container Registry (GHCR) — main branch only
  4. **Deploys** through a protected `production` GitHub Environment (supports manual approval gates) — main branch only
- Pull requests only run lint + test, so nothing gets built or deployed until it's merged to `main`.

## Tech stack

| Layer            | Technology                                  |
|-------------------|----------------------------------------------|
| Runtime           | Node.js 20, Express 4                        |
| Testing           | Jest, Supertest                               |
| Linting           | ESLint                                        |
| Containerization  | Docker (multi-stage build), Docker Compose    |
| CI/CD             | GitHub Actions                                |
| Registry          | GitHub Container Registry (GHCR)              |
| Deployment gate   | GitHub Environments (manual approval support) |

## Architecture

![Architecture diagram](docs/architecture.svg)

```
Developer ──push/PR──▶ GitHub Repo (main)
                              │
                              ▼
                 ┌─────────────────────────┐
                 │   GitHub Actions (CI/CD) │
                 │                          │
                 │  1. Lint  (ESLint)       │
                 │        │                 │
                 │        ▼                 │
                 │  2. Test (Jest, matrix   │
                 │     Node 18/20/22)       │
                 │        │                 │
                 │        ▼                 │
                 │  3. Build & Push image   │
                 │     to GHCR (main only)  │
                 │        │                 │
                 │        ▼                 │
                 │  4. Deploy (protected    │
                 │     "production" env)    │
                 └───────────┬──────────────┘
                              │
                              ▼
                  Production host / cluster
```

Each stage depends on the previous one succeeding (`needs:` in the workflow), so a broken build never reaches production. See [`docs/architecture.svg`](docs/architecture.svg) for the full diagram with notes.

## Project structure

```
cicd-pipeline-demo/
├── .github/workflows/ci-cd.yml   # the pipeline itself
├── src/
│   ├── app.js                    # Express app (routes)
│   └── index.js                  # server entrypoint
├── tests/
│   └── app.test.js               # Jest + Supertest tests
├── docs/
│   └── architecture.svg          # architecture diagram
├── Dockerfile                    # multi-stage, non-root image
├── docker-compose.yml            # local container run
├── .eslintrc.json
├── .dockerignore
├── .gitignore
└── package.json
```

## How to run it

### 1. Locally (Node.js)

Requires Node.js 18+.

```bash
npm install
npm run lint     # ESLint
npm test         # Jest, with coverage
npm start        # runs on http://localhost:3000
```

Verify it's up:

```bash
curl http://localhost:3000/health
# {"status":"ok","uptime":1.2}
```

### 2. With Docker

```bash
docker build -t cicd-pipeline-demo .
docker run -p 3000:3000 cicd-pipeline-demo
```

Or with Docker Compose (includes a health check):

```bash
docker compose up --build
```

### 3. The pipeline itself (on GitHub)

1. Create a new GitHub repo and push this project to it.
2. That's it — no secrets to configure. The workflow uses the automatically-provided `GITHUB_TOKEN` to push images to `ghcr.io/<your-username>/<repo-name>`, so lint, test, and build/push all work out of the box on a fresh clone.
3. Go to **Settings → Actions → General** and confirm workflow permissions are set to "Read and write" (needed so the pipeline can publish to GHCR).
4. *(Optional)* Go to **Settings → Environments → New environment**, name it `production`, and add required reviewers if you want a manual approval gate before deploy.
5. Push to `main` and watch the **Actions** tab run all four stages.
6. Replace the placeholder `echo` commands in the `deploy` job with your real deploy step (SSH, `kubectl`, Fly.io, Render, ECS, etc.) — the job already receives the exact image tag that was just built via `needs.build-and-push.outputs.image-tag`.

## Pipeline stages in detail

| Stage | Trigger | What happens | Fails the build if |
|---|---|---|---|
| Lint | every push / PR | `npm run lint` (ESLint) | style/syntax errors |
| Test | every push / PR | `npm test` across Node 18/20/22 | any test fails |
| Build & Push | push to `main` only | Docker image built and pushed to GHCR, tagged `latest` + short SHA | Dockerfile / build errors |
| Deploy | push to `main` only | Runs inside the `production` environment (can require manual approval) | deploy step exits non-zero |

## API reference

| Method | Path        | Body                  | Description             |
|--------|-------------|------------------------|--------------------------|
| GET    | `/health`   | —                      | Liveness/health check   |
| GET    | `/`         | —                      | API info                |
| POST   | `/api/add`  | `{ "a": 1, "b": 2 }`   | Returns `{ result: 3 }` |

## License

MIT
