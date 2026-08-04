# Phase 1 Install Failure Analysis

## Executive Summary

**Status:** ROOT CAUSE IDENTIFIED  
**Severity:** Critical - Blocks all development  
**Issue:** Infinite recursion in package.json install script  

---

## Problem Identification

### Problematic File
**Location:** `package.json` (root)  
**Line:** 12

### Problematic Script
```json
"scripts": {
  "install": "pnpm install",
  ...
}
```

### Why Recursion Occurs

The root `package.json` defines a custom `install` script that calls `pnpm install`. This creates an infinite loop:

1. User runs: `pnpm install`
2. pnpm loads the root `package.json`
3. pnpm encounters the custom `install` lifecycle hook
4. pnpm executes the hook: `pnpm install` (recursive call)
5. Loop returns to step 2 → **INFINITE RECURSION**

**Mechanism:** pnpm reserves lifecycle hooks including `install`. When a custom `install` script is defined, pnpm executes it INSTEAD OF its default installation behavior. This circumvents dependency resolution and causes pnpm to re-invoke itself indefinitely.

### Why This Was Not Caught

- The script appears harmless (just calls pnpm install)
- No syntax errors present
- The misconfiguration is semantic, not syntactic
- pnpm allows custom lifecycle hooks without warnings

---

## Technical Details

### pnpm Lifecycle Hooks

Reserved lifecycle hooks in pnpm include:
- `preinstall` - runs BEFORE dependency installation
- `install` - runs INSTEAD OF dependency installation
- `postinstall` - runs AFTER dependency installation

**Critical Detail:** The custom `install` hook **replaces** pnpm's default installation behavior. When defined, pnpm does NOT install dependencies; it only runs the custom script.

### Current Behavior Flow
```
pnpm install (user command)
  ↓
Load package.json
  ↓
Detect custom "install" script
  ↓
Execute: pnpm install (recursive)
  ↓
LOOP: Return to "Load package.json"
  ↓
[ELIFECYCLE exit code 1 - Stack depth exceeded or timeout]
```

---

## Root Cause Summary

| Aspect | Details |
|--------|---------|
| **Problematic File** | `package.json` |
| **Problematic Line** | 12 |
| **Problematic Script** | `"install": "pnpm install"` |
| **Hook Type** | Lifecycle hook (reserved by pnpm) |
| **Effect** | Overrides default install → infinite recursion |
| **Error Code** | ELIFECYCLE (exit code 1) |

---

## Exact Fix

### Option 1: Remove the Custom Install Script (RECOMMENDED)
**Action:** Delete line 12 from `package.json`

**Before:**
```json
{
  "scripts": {
    "install": "pnpm install",
    "build": "pnpm -r build",
    ...
  }
}
```

**After:**
```json
{
  "scripts": {
    "build": "pnpm -r build",
    ...
  }
}
```

**Rationale:** The custom `install` script provides no additional functionality. pnpm already performs all necessary installation when invoked. Removing it allows pnpm's default behavior to execute correctly.

---

### Option 2: Rename to a Non-Reserved Name (ALTERNATIVE)
If the script serves documentation purposes, rename it to avoid the reserved lifecycle hook:

**Before:**
```json
"scripts": {
  "install": "pnpm install"
}
```

**After:**
```json
"scripts": {
  "setup": "pnpm install"
}
```

**Usage:** `pnpm run setup`

**Rationale:** Avoids triggering pnpm's lifecycle hook mechanism entirely. Users must explicitly invoke it via `pnpm run setup` rather than relying on default behavior.

---

## Verification Plan

After applying the fix:

1. **Clear pnpm cache:** `pnpm store prune`
2. **Remove lock file:** `rm pnpm-lock.yaml`
3. **Remove node_modules:** `rm -r node_modules` (or equivalent)
4. **Attempt install:** `pnpm install`
5. **Expected outcome:** Dependencies install successfully without recursion

---

## Related Scripts

The following scripts in root `package.json` are correctly configured (no issues):
- `"build": "pnpm -r build"` ✓ (custom script, not a lifecycle hook)
- `"test": "pnpm -r test"` ✓ (custom script, not a lifecycle hook)
- `"dev": "pnpm -r --parallel dev"` ✓ (custom script, not a lifecycle hook)
- All other scripts ✓ (no lifecycle hook conflicts)

---

## Impact Assessment

| Category | Impact |
|----------|--------|
| **Installation** | BLOCKED - Cannot install dependencies |
| **Development** | BLOCKED - Cannot proceed to pnpm build or pnpm test |
| **CI/CD** | BLOCKED - Pipeline fails at dependency resolution |
| **Fix Complexity** | TRIVIAL - One-line deletion |
| **Risk Level** | NONE - Removing redundant script |

---

## Conclusion

The recursive install loop is caused by a custom `install` lifecycle hook that calls `pnpm install` recursively. This is a misconfiguration in `package.json` line 12.

**Fix:** Remove the custom `install` script entirely (Option 1 - Recommended).

**Effort:** <1 minute  
**Risk:** None  
**Status:** Ready to implement upon user approval
