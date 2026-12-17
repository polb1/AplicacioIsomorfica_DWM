---
name: revisio-git
description: Review pending changes before a commit, checking security, the architecture rules in CLAUDE.md and missing tests. Use when the user asks to review the work or prepare a commit.
---
When the user asks to review the work or prepare a commit:
1. Run `git status` and `git diff` to see all pending changes.
2. Check the changes follow the architecture in `CLAUDE.md`: MongoDB only inside `src/services/`, `'use client'` only where needed, data fetched in Server Components, Zod validation and session check in every Server Action, every query filtered by `ownerId`.
3. Verify no API keys, passwords, connection strings or other secrets are exposed, and that `.env.local` is not staged.
4. Check that new service functions and `src/lib/license-status.ts` have Vitest tests.
5. Run the verification steps from `CLAUDE.md` section 6 and report the result.
6. If everything is correct, propose a Conventional Commits message and wait for confirmation before committing.
