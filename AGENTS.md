# AGENTS.md

This file provides guidance to AI coding agents when working with code in this repository.

## Build & Development Commands

All commands run inside the DevContainer.

```bash
# Install dependencies (also runs automatically via postCreateCommand)
devcontainer exec --workspace-folder . pnpm install --frozen-lockfile

# Build everything (TypeScript + demo pages)
devcontainer exec --workspace-folder . pnpm run build

# Build TypeScript only (outputs to esm/)
devcontainer exec --workspace-folder . pnpm run buildTS

# Type check without emitting
devcontainer exec --workspace-folder . pnpm exec tsc --noEmit

# Start dev server (demo-showcase + tsc watch)
devcontainer exec --workspace-folder . pnpm run start:dev

# Run tests (Vitest in browser mode with headless Chromium)
devcontainer exec --workspace-folder . pnpm test

# Run a single test file
devcontainer exec --workspace-folder . pnpm test __test__/SliderView.spec.ts

# Coverage report
devcontainer exec --workspace-folder . pnpm run coverage
```

Each worktree has its own DevContainer. In a new worktree, run `devcontainer up --workspace-folder .` once before the other commands.
