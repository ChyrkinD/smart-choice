# Validators

> Evaluation date: 2026-12-06 · Status: in progress (candidates selected)

## What we compare

Validating input data (body, query, params) and inferring types from schemas. What matters: Standard Schema, export to JSON Schema / OpenAPI, bundle size, speed.

## Candidates

The 5 most popular validators by GitHub stars. Popularity data changes quickly ([A7](../README.md#assumptions)), so every number has the date it was taken.

| Tool | Version | Repository | GitHub stars | Stars as of | Documentation |
|---|---|---|---|---|---|
| Zod | 4.6.7 | [colinhacks/zod](https://github.com/colinhacks/zod) | 44,617 | 2026-12-04 | [zod.dev](https://zod.dev) |
| Yup | 1.7.1 | [jquense/yup](https://github.com/jquense/yup) | 23,644 | 2026-12-04 | [README](https://github.com/jquense/yup#readme) |
| Joi | 18.3.2 | [hapijs/joi](https://github.com/hapijs/joi) | 21,164 | 2026-12-04 | [joi.dev/api](https://joi.dev/api/) |
| Ajv | 8.20.0 | [ajv-validator/ajv](https://github.com/ajv-validator/ajv) | 14,882 | 2026-12-06¹ | [ajv.js.org](https://ajv.js.org) |
| class-validator | 0.15.1 | [typestack/class-validator](https://github.com/typestack/class-validator) | 11,855 | 2026-12-06¹ | [README](https://github.com/typestack/class-validator#readme) |

Versions: latest on npm, checked 2026-12-06.

¹ Taken from npm-compare.com on 2026-12-06; the site does not state when it last refreshed the numbers.

**Considered, but outside the top 5 by stars:** Valibot (~9.0k, [valibot.dev](https://valibot.dev)), ArkType (~7.9k, [arktype.io](https://arktype.io)), TypeBox, Superstruct. Stars are not the only criterion: Valibot, ArkType and TypeBox are newer and may still be scored later as modern alternatives.

## Reference scenario

All candidates implement the same realistic example: a `POST /users` JSON body and a `GET /users` query (formats, nested objects, arrays, enums, defaults, transformations, coercion, stripping unknown keys). Rules, shared test cases and a no-library baseline are in [`packages/validators`](../packages/validators/README.md).

## Weight changes

Default weights from the [README](../README.md#weights). If they change, explain why.

## Scores (0–3)

| Tool | TS | ESM | Maintenance | Ecosystem | Performance | DX | Standards | Weighted score |
|---|---|---|---|---|---|---|---|---|
| | | | | | | | | |

## Notes per tool

### <Tool>
- **Strengths:**
- **Weaknesses:**
- **When to choose:**
- **Verdict:** default choice / niche / not recommended
- **Sources:**

## Category conclusion

Default choice, niche options and why.

## Sources

Data taken on 2026-12-06.

- GitHub repositories: [Zod](https://github.com/colinhacks/zod), [Yup](https://github.com/jquense/yup), [Joi](https://github.com/hapijs/joi), [Ajv](https://github.com/ajv-validator/ajv), [class-validator](https://github.com/typestack/class-validator), [Valibot](https://github.com/fabian-hiller/valibot), [ArkType](https://github.com/arktypeio/arktype)
- Star counts for Zod, Yup, Joi: [star-history.com: validation libraries](https://www.star-history.com/compare/validation-library) (data through 2026-12-04)
- Star counts for Ajv and class-validator: [npm-compare.com: ajv vs class-validator vs joi vs yup vs zod](https://npm-compare.com/ajv,class-validator,joi,yup,zod)
- Versions: npm registry (`https://registry.npmjs.org/<package>/latest`)
- Documentation: [zod.dev](https://zod.dev), [joi.dev](https://joi.dev/api/), [ajv.js.org](https://ajv.js.org), [valibot.dev](https://valibot.dev), [arktype.io](https://arktype.io)
