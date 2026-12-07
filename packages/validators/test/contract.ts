import { describe, expect, it } from "vitest";
import {
  createUserInvalid,
  createUserValid,
  listUsersQueryInvalid,
  listUsersQueryValid,
  type InvalidCase,
  type ValidCase,
} from "../src/scenario/cases.ts";
import type { ScenarioValidators, ValidationResult } from "../src/scenario/types.ts";

function runCases<T>(
  validate: (input: unknown) => ValidationResult<T>,
  valid: ValidCase<T>[],
  invalid: InvalidCase[],
) {
  it.each(valid)("accepts: $name", ({ input, expected }) => {
    const result = validate(input);
    expect(result).toEqual({ success: true, data: expected });
  });

  it.each(invalid)("rejects: $name", ({ input, expectedPaths }) => {
    const result = validate(input);
    expect(result.success).toBe(false);
    if (result.success) return;
    const paths = result.issues.map((issue) => issue.path);
    for (const path of expectedPaths) expect(paths).toContainEqual(path);
  });
}

/** Runs the shared reference scenario against one validator adapter. */
export function describeScenario(name: string, validators: ScenarioValidators) {
  describe(`${name}: reference scenario`, () => {
    describe("POST /users body", () => {
      runCases(validators.createUser, createUserValid, createUserInvalid);
    });
    describe("GET /users query", () => {
      runCases(validators.listUsersQuery, listUsersQueryValid, listUsersQueryInvalid);
    });
  });
}
