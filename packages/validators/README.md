# @smart-choice/validators

Every validator in the comparison implements the same **reference scenario**, so the libraries are compared on the same input, rules and expected output.

## Reference scenario

The data a typical REST API validates most often: creating a resource from a JSON body, and listing it with query parameters. The resource is a user.

### `POST /users` body

| Field | Rule | Output |
|---|---|---|
| `email` | required string, valid email, at most 254 characters | trimmed, lower-cased |
| `password` | required string, 8–72 characters (72 is the bcrypt limit), at least one letter and one digit | as is |
| `name` | required string, 1–100 characters after trim | trimmed |
| `birthDate` | required `YYYY-MM-DD`, a real calendar day, not in the future | `Date` (UTC midnight) |
| `phone` | optional, E.164 (`+380501234567`) | as is |
| `role` | optional, `"user"` or `"admin"` | default `"user"` |
| `address` | optional object: `country` (ISO 3166-1 alpha-2, e.g. `UA`), `city` (1–100), `street` (1–200), `postalCode` (1–20), all required | nested object |
| `tags` | optional array of strings 1–30 characters, at most 10, unique | default `[]` |
| `acceptTerms` | required, must be `true` | `true` |
| any other key | allowed in input | **stripped** (mass-assignment protection) |

### `GET /users` query

Query parameters always arrive as strings, so numbers must be coerced.

| Param | Rule | Default |
|---|---|---|
| `page` | integer ≥ 1 | `1` |
| `limit` | integer 1–100 | `20` |
| `sort` | `createdAt`, `-createdAt`, `name`, `-name` | `-createdAt` |
| `role` | optional, `user` or `admin` | none |
| `search` | optional string, 1–100 characters after trim | none |
| any other param | allowed in input | stripped |

### What the scenario checks in a library

Type inference from the schema, string formats (email, E.164, ISO date), custom rules (password, unique items), nested objects and arrays with precise error paths (`["address", "country"]`, `["tags", 1]`), enums, defaults, transformations (trim, lower-case, string → `Date`, string → number), stripping unknown keys, and reporting all errors at once instead of the first one.

## Files

- [`src/scenario/types.ts`](src/scenario/types.ts): output types and the adapter interface (`ScenarioValidators`) each library implements.
- [`src/scenario/cases.ts`](src/scenario/cases.ts): shared valid and invalid inputs with expected output or error paths.
- [`src/baseline/`](src/baseline/index.ts): the same rules written by hand without a library, as a reference point for code size and to prove the cases are consistent.
- [`test/contract.ts`](test/contract.ts): `describeScenario(name, adapter)` runs every case against an adapter.

## Adding a library

1. `pnpm --filter @smart-choice/validators add <library>`
2. Create `src/<library>/index.ts` that exports a `ScenarioValidators` object. Its schemas should produce `CreateUser` and `ListUsersQuery`, and its errors should be mapped to `ValidationIssue`.
3. Create `test/<library>.test.ts` with `describeScenario("<library>", adapter)`.
