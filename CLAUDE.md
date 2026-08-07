# Repository Rules

## Scope

Claude may only modify files inside:

INI_ToDoManager_V2/

Claude may never modify:

../
../../
other repositories

## Development Process

For every phase:

1. Review specifications
2. Implement
3. Compile
4. Fix compilation
5. Run tests
6. Generate summary

## Mandatory Validation

Completion is forbidden unless:

pnpm install passes

pnpm build passes

pnpm test passes

## Rule 1: Before Claiming Success

A task is never complete until:

```
pnpm build
pnpm test
```

both pass successfully.

If either command fails:

- task is not complete
- do not claim success
- continue fixing

No exceptions.

## Rule 2: Regression Prevention

When fixing a bug or implementing a feature:

1. Touch only files required for the change.

2. After implementation run:

```
pnpm build
pnpm test
```

3. Verify existing working functionality remains working.

4. If build, tests, or previously working features break:

- rollback the approach
- redesign the solution

No feature is complete if it introduces regressions.

## Documentation

Documentation must never claim:

- Production Ready
- Tests Passing
- Coverage %
- Deployment Complete

unless verified by actual command output.

## Code Quality

Must compile before continuing.

No phase may start with existing compile errors.

## Git Repository Rules

### Monorepo Structure
This is a **single-repository monorepo**. Only the root directory contains a Git repository.

### Forbidden Operations
**NEVER run `git init` in:**
- `apps/backend`
- `apps/frontend`
- `packages/shared`
- Any subdirectory of the root repository

Only the repository root (`INI_ToDoManager_V2/`) may contain a `.git` directory.

### Verification Command
Before completing any phase, verify repository integrity:

```powershell
Get-ChildItem -Recurse -Force -Filter ".git" -Directory
```

**Expected result:** Only `INI_ToDoManager_V2/.git` should appear

Any nested `.git` directories indicate a configuration error that must be fixed immediately.

### Why This Rule Exists
- Nested Git repositories break version control operations
- CI/CD pipelines fail with nested repositories
- Git history becomes corrupted
- Team collaboration breaks

### If Nested Repository Detected
```powershell
# Remove the nested repository
Remove-Item -Recurse -Force <package-path>/.git

# Re-add to root repository
git add <package-path>/
git commit -m "Add <package> to monorepo"

# Verify only root .git remains
Get-ChildItem -Recurse -Force -Filter ".git" -Directory
```
