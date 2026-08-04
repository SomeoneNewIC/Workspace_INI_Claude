# Git Repository Rules — Monorepo Structure

**Last Updated:** 2026-08-04  
**Project:** INI_ToDoManager_V2  
**Type:** Single Repository Monorepo

---

## Core Rule

**One `.git` directory only — at repository root.**

```
INI_ToDoManager_V2/
├── .git/                    ← ONLY this .git directory allowed
├── apps/
│   ├── backend/            ← NO .git
│   ├── frontend/           ← NO .git
├── packages/
│   ├── shared/             ← NO .git
└── ...
```

---

## Forbidden Operations

### ❌ NEVER Execute

```bash
# Inside apps/backend
git init          # ✗ FORBIDDEN

# Inside apps/frontend
git init          # ✗ FORBIDDEN

# Inside packages/shared
git init          # ✗ FORBIDDEN

# Inside any subdirectory
git init          # ✗ FORBIDDEN
```

### ✅ Only Execute At

```bash
# Only at repository root
cd INI_ToDoManager_V2
git init          # ✓ ALLOWED (already exists)
```

---

## Verification

### Check Repository Integrity

**PowerShell:**
```powershell
cd INI_ToDoManager_V2
Get-ChildItem -Recurse -Force -Filter ".git" -Directory
```

**Bash/Unix:**
```bash
find . -name ".git" -type d
```

### Expected Output

**PowerShell (Success):**
```
Directory: C:\Users\...\INI_ToDoManager_V2

Mode                 LastWriteTime         Length Name
----                 -------------         ------ ----
d--h--          8/4/2026   1:53 PM                .git
```

**Bash/Unix (Success):**
```
./INI_ToDoManager_V2/.git
```

### Detection Failure

If output shows:
```
INI_ToDoManager_V2/.git
INI_ToDoManager_V2/apps/backend/.git      ← PROBLEM
```

**Immediate Action Required:** See "Recovery" section below

---

## Why This Rule

### Problem: Nested Repositories Break Everything

#### 1. Git Operations Fail
```bash
git add apps/backend/src/app.module.ts
# Error: Git confused about repository ownership
# Result: Untrackable changes
```

#### 2. Submodule Misinterpretation
```bash
git status
# Backend appears as monolithic block, not individual files
# Result: Cannot see which files changed
```

#### 3. CI/CD Pipeline Breaks
```bash
# Deployment job fails
# Cannot clone and initialize submodules
# Pipeline stalls indefinitely
```

#### 4. History Corruption
```bash
git reset --hard HEAD~1
# Only root resets, backend doesn't
# Result: Inconsistent state between packages
```

#### 5. Team Collaboration Fails
```bash
# Developer A: checkout feature branch (affects root)
# Developer B: backend still on master
# Result: Different developers see different code states
```

---

## Recovery: Remove Nested Repository

### If Nested `.git` is Detected

```powershell
# Navigate to root
cd INI_ToDoManager_V2

# Remove nested .git directory
Remove-Item -Recurse -Force apps/backend/.git

# Verify removal
Get-ChildItem -Recurse -Force -Filter ".git" -Directory
# Expected: Only INI_ToDoManager_V2/.git listed

# Add package to root repository
git add apps/backend/
git commit -m "Add backend package to monorepo"

# Final verification
git status
# Expected: "nothing to commit, working tree clean"
```

### Bash/Unix Equivalent

```bash
# Navigate to root
cd INI_ToDoManager_V2

# Remove nested .git directory
rm -rf apps/backend/.git

# Verify removal
find . -name ".git" -type d
# Expected: Only ./INI_ToDoManager_V2/.git

# Add package to root repository
git add apps/backend/
git commit -m "Add backend package to monorepo"

# Final verification
git status
# Expected: "nothing to commit, working tree clean"
```

---

## Phase Completion Checklist

Before completing ANY phase:

- [ ] Run: `Get-ChildItem -Recurse -Force -Filter ".git" -Directory`
- [ ] Verify: Only `INI_ToDoManager_V2/.git` appears
- [ ] Run: `git status` (should be clean)
- [ ] Run: `git log --oneline` (should show root history only)
- [ ] Confirm: No nested `.git` directories exist
- [ ] Sign off: Repository integrity verified

---

## Implementation Examples

### Adding a New Package (Correct Way)

```bash
# 1. Create package directory
mkdir -p packages/my-package
cd packages/my-package

# 2. DO NOT run git init here

# 3. Create package files
touch package.json
touch src/index.ts

# 4. Return to root
cd ../..

# 5. Add to root repository
git add packages/my-package/
git commit -m "Add my-package to monorepo"

# 6. Verify only root .git exists
Get-ChildItem -Recurse -Force -Filter ".git" -Directory
```

### If You Accidentally Run git init in a Package

```bash
# You're in apps/backend and ran: git init
# Now there's apps/backend/.git (WRONG)

# Fix it:
cd apps/backend
rm -rf .git

# Go to root
cd ../..

# Add the package
git add apps/backend/
git commit -m "Add backend to monorepo (remove nested git)"

# Verify
Get-ChildItem -Recurse -Force -Filter ".git" -Directory
```

---

## Tools and Automation

### Git Hooks (Future Implementation)

To prevent accidental `git init` in subdirectories, use pre-commit hook:

```bash
#!/bin/bash
# .git/hooks/pre-commit

# Check for nested .git directories
nested_git=$(find . -path "./.git" -prune -o -name ".git" -type d -print)
if [ ! -z "$nested_git" ]; then
  echo "ERROR: Nested .git directories detected:"
  echo "$nested_git"
  echo "Remove nested .git and commit fix"
  exit 1
fi

exit 0
```

### CI/CD Validation

Add to pipeline (before build):

```yaml
# .github/workflows/verify-repo.yml
- name: Verify Single Repository
  run: |
    git_dirs=$(find . -name ".git" -type d | wc -l)
    if [ $git_dirs -gt 1 ]; then
      echo "ERROR: Multiple .git directories found"
      exit 1
    fi
```

---

## Reference

| Rule | Impact | Severity |
|------|--------|----------|
| One `.git` per root | Version control integrity | Critical |
| No `git init` in packages | CI/CD functionality | Critical |
| Verification before phase end | Quality assurance | High |
| Recovery procedure documented | Operational resilience | High |

---

## FAQ

**Q: Can we use git submodules instead?**  
A: No. This is a pnpm monorepo, not a git submodule structure. All code in one repository.

**Q: What if a package needs its own version control?**  
A: Use git tags and branches at root level. Each package still tracked together.

**Q: Can we have separate remotes for each package?**  
A: No. Single repository means single remote. Push/pull applies to entire monorepo.

**Q: What if I accidentally committed a nested .git?**  
A: Run recovery procedure in this document immediately. Fix will resolve it.

---

## Contact & Questions

For questions about Git structure or recovery procedures:
1. Review this document
2. Check `CLAUDE.md` Git Rules section
3. Reference `docs/04_QUALITY/GIT_REPOSITORY_INTEGRITY_REPORT.md` for technical details

---

**Last Verified:** 2026-08-04  
**Repository Integrity:** ✅ VERIFIED (Only root `.git` present)

