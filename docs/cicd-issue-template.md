# 🚀 Setup CI/CD Pipeline for Bearfoot Backoffice

**Title:** Setup CI/CD Pipeline for Next.js Backoffice (Build, Test, and Deploy)

**Description:**
We need to establish a robust Continuous Integration and Continuous Deployment (CI/CD) pipeline for the Bearfoot Backoffice project to automate our build, testing, and deployment processes. This will ensure code quality and streamline our release cycle.
---

## 📋 Task Breakdown 

### Phase 1: Preparation & Environment Setup
- [ ] **Setup Environments:** Define deployment environments (e.g., Staging, Production).
- [ ] **Secret Management:** Configure necessary secrets (Database URL, JWT Secret, AWS Credentials, Stripe Keys) in **GitHub Repository Secrets**. *Never hardcode secrets.*
- [ ] **Setup Pipeline:** Create `.github/workflows/` directory to hold the GitHub Actions workflows.

- [ ] **Dockerization:** Create a `Dockerfile` and `docker-compose.yml` if we plan to deploy as a container.

- [ ] **Docker Compose:** Create a `docker-compose.yml` file for local development and testing.

- [ ] **Code Quality Tools:** Setup pre-commit hooks (e.g., Husky + lint-staged) so developers catch errors before pushing code.

### Phase 2: Continuous Integration (CI) - Development Pipeline
Create a workflow (`ci.yml`) triggered on `Push` or `Pull Request` to the `develop` or feature branches.
- [ ] **Code Checkout & Setup:**
  - Checkout the repository.
  - Set up Node.js (v20+).
  - Cache `node_modules` and Next.js `.next/cache` to speed up builds.
- [ ] **Install Dependencies:** Run `npm ci` or `yarn install --frozen-lockfile`.
- [ ] **Security Scanning:**
  - Run `npm audit` or integrate tools like Snyk/Dependabot to check for vulnerable dependencies.
- [ ] **Linting & Code Formatting:**
  - Run `npm run lint` (ESLint) to catch syntax and style issues.
  - Run type checking (`tsc --noEmit`).
- [ ] **Database & Prisma Checks:**
  - Validate Prisma schema (`npx prisma validate`).
  - Generate Prisma Client (`npx prisma generate`).
- [ ] **Build Process:**
  - Run `npm run build` to ensure the Next.js application compiles successfully.

### Phase 3: Production Pipeline
Create a separate workflow (`deploy.yml`) triggered **only** on a push or merge to the `main` branch.
- [ ] **Run CI Steps First:** Ensure the code passes all CI checks (Lint, Prisma, Build) before proceeding.
- [ ] **Build & Push Docker Image:**
  - Authenticate to GitHub Container Registry (GHCR).
  - *Best Practice:* Enable **Docker layer caching** (e.g., `docker/build-push-action`) to speed up subsequent builds.
  - Build Docker Image using the `Dockerfile`.
  - *Best Practice:* **Image Tagging Strategy:** Tag images with the specific Git commit SHA (e.g., `ghcr.io/org/repo:abc1234`) instead of just `latest` to ensure predictable deployments and easy rollbacks.
  - Push the image to GHCR.
- [ ] **Artifact Deployment (VPS/EC2/Docker):**
  - SSH into the production server.
  - Pull the specific image tag from GHCR.
  - Restart the service using Docker Compose.
- [ ] **Database Migration (Production):**
  - Run `npx prisma migrate deploy` safely during the deployment process.

---

## ✅ Acceptance Criteria
- [ ] A pipeline configuration file (e.g., `.github/workflows/ci-cd.yml`) exists in the repository.
- [ ] Every Pull Request automatically triggers Linting and Build checks.
- [ ] A PR cannot be merged if the CI pipeline fails.
- [ ] Merging to the `main` branch automatically deploys the application to the designated environment.
- [ ] Database migrations are executed automatically and safely during deployment.
- [ ] Rollback procedures are documented in case a deployment fails.

## 💡 Notes and Questions for Discussion
- Which CI/CD platform will we be using? (GitHub Actions, GitLab CI, Jenkins, etc. - *GitHub Actions is highly recommended for this stack*)
- Where are we deploying the application? (Vercel, AWS, DigitalOcean VPS, etc.)
- Do we need to add automated unit tests (e.g., Jest) or E2E tests (e.g., Cypress/Playwright) to the CI pipeline now or in the future?
- What is our notification channel for CI/CD alerts? (e.g., Slack, Microsoft Teams, Discord webhook for deployment success/failure)
