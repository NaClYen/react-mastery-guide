# Educational Content Quality & Execution Guide

**Created**: 2025-11-23
**Purpose**: To prevent recurrence of execution errors and ensure high-precision educational content.

## Root Cause Analysis

This guide stems from a specific incident where:
1. The project was initialized with React 19.2.0 (latest at the time)
2. User requirements specified React 18.3 (team constraint)
3. Specs documentation was written claiming features were "extracted" when they were still inline
4. Educational comments used hedging language that undermined teaching clarity

**Key Lesson**: For educational content, *precision is paramount*. A single version mismatch or "ghost feature" erodes learner trust.

---

## 1. Requirement Precision & Version Control
*   **Explicit Version Confirmation**: Never assume "latest" is the target. Explicitly confirm framework versions (e.g., React 18.3 vs 19) at the project start.
    *   *Action*: Check `package.json` immediately after initialization to ensure it matches the requirement.
    *   *Root Cause*: Vite defaults to latest React version; I failed to verify against user's team constraint.
*   **Constraint Adherence**: Strictly follow team constraints (e.g., "use zh-TW", "React 18 only").

## 2. Documentation <-> Implementation Parity
*   **The "Ghost Feature" Rule**: Never document a refactor (e.g., "extracted hook") unless the file actually exists in the file system.
    *   *Failure Mode*: Claiming `useOnlineStatus` was extracted when it was still inline.
    *   *Root Cause*: I wrote specs based on *intended* state rather than *actual* state.
*   **Version Consistency**: The version stated in `specs/*.md` must match `package.json` exactly.
    *   *Action*: Cross-reference `package.json` whenever updating specs.

## 3. Pedagogical Clarity
*   **Unambiguous Examples**: Educational code must be confident. Avoid hedging comments like "This is good, but actually...".
    *   *Standard*: If an example is simplified for teaching, state the scope limitation in a separate "Note" block, not in the code comment itself.
    *   *Failure Mode*: Effects.tsx comment said "this is good, but usually use refs..." which confused the learning objective.
*   **Architectural Honesty**: If a pattern is described as "Clean/Extracted", the file structure must reflect that (e.g., separate files for hooks).

## 4. Pre-Delivery Audit Checklist
Before submitting work for review, verify:
- [ ] **Versions**: Does `package.json` match the requested version?
- [ ] **Specs**: Do the specs accurately reflect the *current* state of the code (not the planned state)?
- [ ] **Structure**: Do all "extracted" components/hooks exist as separate files?
- [ ] **Comments**: Are code comments clear, accurate, and free of confusing caveats?
- [ ] **Cross-Check**: Run `git diff` to verify that new files mentioned in docs are actually staged.

