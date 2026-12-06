import { describe, expect, it } from "vitest";
import { category } from "../src/index.ts";

describe("workspace setup", () => {
  it("resolves the package source", () => {
    expect(category).toBeTypeOf("string");
  });
});
