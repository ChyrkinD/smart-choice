# packages

Each research category is a separate pnpm workspace: `packages/<category>`.

- **Shared (root):** `tsconfig.base.json` (strict, ESM, `nodenext`), devDependencies `typescript`, `vitest`, `@types/node`, and `vitest.config.ts`.
- **Per package:** a `package.json` with dependencies for that category only (Prisma, Drizzle, Zod…) and a `tsconfig.json` that `extends` the base config.

## Commands

```sh
pnpm install                                      # all packages
pnpm typecheck                                    # tsc in every package
pnpm test                                         # all tests (Vitest projects)
pnpm --filter @smart-choice/orm test              # tests for one category
pnpm --filter @smart-choice/orm add drizzle-orm   # dependency for one category only
```

## Adding a package

Copy any category and change `name` in its `package.json`. Relative imports use the `.ts` extension (Node 24 runs TypeScript directly).
