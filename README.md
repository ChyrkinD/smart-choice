# smart-choice

A personal research of technologies for building REST APIs on Node.js. The goal is to compare tools against a single set of criteria and find out which ones meet modern development standards by default, and which ones are tailored to specific use cases.

> Status: skeleton. Criteria and categories are fixed; the research itself has not started yet.

## Goal

1. For each category (ORMs, validators, frameworks, etc.), compare the main tools against the same criteria.
2. Give each tool a verdict: **default choice**, **niche** (good for specific cases) or **not recommended** (outdated, inactive or has a better replacement).
3. Assemble a recommended stack for a new REST API from the winners and explain when it is worth deviating from it.

## Assumptions

These are the boundaries of the evaluation. If an assumption does not fit, it should be changed before the research starts, because the scores depend on it.

- **[A1] Language: TypeScript.** The main scenario is a new TypeScript project in strict mode. Plain JavaScript is only considered as "can it be used without TS".
- **[A2] Runtime: Node.js LTS (24 and 26).** Bun and Deno support is a plus, but not a requirement.
- **[A3] Modules: ESM-first.** A package that only works as CommonJS gets a lower score on the ESM criterion.
- **[A4] Project type: a new (greenfield) medium-sized REST API**, not a legacy migration and not a single-function microservice. Specific cases (serverless, edge, monorepo) are noted separately in the "when to choose" section.
- **[A5] Database for ORMs: PostgreSQL** as the primary one, other databases as an extra plus.
- **[A6] Scores are personal.** This is not a ranking for everyone, but a reasoned decision for my own needs. Every score has a source or a personal experiment behind it.
- **[A7] Activity and popularity data** (stars, downloads, releases) is recorded with a date, because it goes stale quickly.

## Evaluation criteria

Each tool is scored on a **0–3** scale for each criterion:

| Score | Meaning |
|---|---|
| 0 | Missing or a serious problem |
| 1 | Present, but with noticeable limitations or workarounds |
| 2 | Good, minor remarks |
| 3 | Excellent, the benchmark of the category |

### 1. TypeScript and type inference
Whether types are built in rather than coming from `@types`. Whether types are inferred from definitions (schemas, models, routes) without duplication. Whether it works under `strict`. How clear type errors are and whether the IDE slows down on large schemas.

### 2. ESM
Native ES module support, a correct `exports` field in `package.json`, compatibility with `"type": "module"` and `moduleResolution: "nodenext"`. Whether it requires a bundler or special configuration.

### 3. Maintenance activity
Date of the last release, release frequency, response time on issues and PRs, number of active maintainers (the "single author" risk), presence of a roadmap and a semver policy.

### 4. Ecosystem
Integrations with other categories (framework ↔ validator ↔ documentation), plugins, documentation quality, number of examples, availability of answers to common questions.

### 5. Performance
Throughput and latency where it matters (frameworks, validators, loggers, serialization). Cold start time and dependency size (important for serverless). Numbers from public benchmarks are marked as "third-party"; own measurements live in [`benchmarks/`](benchmarks/).

### 6. DX (developer experience)
How much code a typical scenario needs, quality of error messages, debugging, migrations/code generation, learning curve.

### 7. Standards compliance
Support for open standards rather than only proprietary formats:
- **OpenAPI 3.1**: generating or consuming the specification.
- **JSON Schema** (draft 2020-12): exporting or using schemas.
- **Standard Schema**: implementing the shared validator interface so libraries are interchangeable.
- Others per category: RFC 9457 (Problem Details for errors), OpenTelemetry (logging and tracing), OAuth 2.1 / OpenID Connect (authentication), Web Fetch API (`Request`/`Response`).

### Weights

The final score is a weighted sum. Default weights:

| Criterion | Weight |
|---|---|
| TypeScript and type inference | 1.5 |
| ESM | 1 |
| Maintenance activity | 1.5 |
| Ecosystem | 1 |
| Performance | 1 |
| DX | 1.5 |
| Standards compliance | 1.5 |

A category may change the weights if justified (for example, for a logger performance matters more than DX). The change must be explained in the category file.

### Verdict

The score does not determine the verdict automatically. The verdict is written in words:
- **Default choice**: I would use it in a new project without extra conditions.
- **Niche**: strong in a specific scenario (state which), but not as a general choice.
- **Not recommended**: there is a better alternative, the project is inactive, or it fails the basic criteria.

## Categories

| Category | File | Status |
|---|---|---|
| ORMs and query builders | [research/orm.md](research/orm.md) | not started |
| Validators | [research/validators.md](research/validators.md) | not started |
| Frameworks | [research/frameworks.md](research/frameworks.md) | not started |
| API documentation | [research/api-docs.md](research/api-docs.md) | not started |
| Testing | [research/testing.md](research/testing.md) | not started |
| Logging | [research/logging.md](research/logging.md) | not started |
| Authentication | [research/auth.md](research/auth.md) | not started |

## Repository structure

```
research/     research per category, one file per category
templates/    category file template
benchmarks/   own reproducible benchmarks
```

## How to add research

1. Copy [`templates/category.md`](templates/category.md) or open the existing file in `research/`.
2. Fill in the score table, with the date and sources.
3. Write a verdict for each tool and a conclusion for the category.
4. Update the status in the categories table above.

## License

[MIT](LICENSE)
