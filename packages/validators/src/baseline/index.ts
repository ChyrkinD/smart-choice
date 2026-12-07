/**
 * Baseline: the reference scenario validated by hand, without a library.
 * It proves the shared cases are consistent and shows how much code
 * a library saves.
 */
import {
  roles,
  sortFields,
  type Address,
  type CreateUser,
  type ListUsersQuery,
  type Role,
  type ScenarioValidators,
  type SortField,
  type ValidationIssue,
  type ValidationResult,
} from "../scenario/types.ts";

type Path = ValidationIssue["path"];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const E164 = /^\+[1-9]\d{6,14}$/;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const COUNTRY = /^[A-Z]{2}$/;
const INTEGER = /^\d+$/;

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

class Collector {
  readonly issues: ValidationIssue[] = [];
  add(path: Path, message: string): undefined {
    this.issues.push({ path, message });
    return undefined;
  }
  /** Trimmed string within length bounds. */
  string(v: unknown, path: Path, min: number, max: number): string | undefined {
    if (typeof v !== "string") return this.add(path, "Expected a string");
    const s = v.trim();
    if (s.length < min || s.length > max) {
      return this.add(path, `Expected ${min}-${max} characters`);
    }
    return s;
  }
  oneOf<T extends string>(v: unknown, path: Path, options: readonly T[]): T | undefined {
    if (typeof v === "string" && (options as readonly string[]).includes(v)) return v as T;
    return this.add(path, `Expected one of: ${options.join(", ")}`);
  }
}

function parseBirthDate(c: Collector, v: unknown): Date | undefined {
  const path = ["birthDate"];
  if (typeof v !== "string") return c.add(path, "Expected a date string");
  const m = ISO_DATE.exec(v);
  if (!m) return c.add(path, "Expected format YYYY-MM-DD");
  const date = new Date(`${v}T00:00:00.000Z`);
  const [, y, mo, d] = m.map(Number);
  if (
    Number.isNaN(date.getTime()) ||
    date.getUTCFullYear() !== y ||
    date.getUTCMonth() + 1 !== mo ||
    date.getUTCDate() !== d
  ) {
    return c.add(path, "Not a real date");
  }
  if (date.getTime() > Date.now()) return c.add(path, "Date is in the future");
  return date;
}

function parseAddress(c: Collector, v: unknown): Address | undefined {
  if (!isRecord(v)) return c.add(["address"], "Expected an object");
  const country = typeof v.country === "string" && COUNTRY.test(v.country)
    ? v.country
    : c.add(["address", "country"], "Expected an ISO 3166-1 alpha-2 code");
  const city = c.string(v.city, ["address", "city"], 1, 100);
  const street = c.string(v.street, ["address", "street"], 1, 200);
  const postalCode = c.string(v.postalCode, ["address", "postalCode"], 1, 20);
  if (country === undefined || city === undefined || street === undefined || postalCode === undefined) {
    return undefined;
  }
  return { country, city, street, postalCode };
}

function parseTags(c: Collector, v: unknown): string[] | undefined {
  if (v === undefined) return [];
  if (!Array.isArray(v)) return c.add(["tags"], "Expected an array");
  if (v.length > 10) return c.add(["tags"], "Expected at most 10 items");
  const tags = v.map((t, i) => c.string(t, ["tags", i], 1, 30));
  if (tags.some((t) => t === undefined)) return undefined;
  if (new Set(tags).size !== tags.length) return c.add(["tags"], "Expected unique items");
  return tags as string[];
}

export function createUser(input: unknown): ValidationResult<CreateUser> {
  const c = new Collector();
  if (!isRecord(input)) {
    return { success: false, issues: [{ path: [], message: "Expected an object" }] };
  }

  let email: string | undefined;
  if (typeof input.email !== "string") c.add(["email"], "Expected a string");
  else {
    const e = input.email.trim().toLowerCase();
    if (e.length > 254 || !EMAIL.test(e)) c.add(["email"], "Invalid email");
    else email = e;
  }

  let password: string | undefined;
  if (typeof input.password !== "string") c.add(["password"], "Expected a string");
  else if (input.password.length < 8 || input.password.length > 72) {
    c.add(["password"], "Expected 8-72 characters");
  } else if (!/[A-Za-z]/.test(input.password) || !/\d/.test(input.password)) {
    c.add(["password"], "Expected at least one letter and one digit");
  } else password = input.password;

  const name = c.string(input.name, ["name"], 1, 100);
  const birthDate = parseBirthDate(c, input.birthDate);

  let phone: string | undefined;
  if (input.phone !== undefined) {
    if (typeof input.phone === "string" && E164.test(input.phone)) phone = input.phone;
    else c.add(["phone"], "Expected E.164 format, e.g. +380501234567");
  }

  const role: Role | undefined =
    input.role === undefined ? "user" : c.oneOf(input.role, ["role"], roles);
  const address = input.address === undefined ? undefined : parseAddress(c, input.address);
  const tags = parseTags(c, input.tags);
  if (input.acceptTerms !== true) c.add(["acceptTerms"], "Terms must be accepted");

  if (
    c.issues.length > 0 ||
    email === undefined ||
    password === undefined ||
    name === undefined ||
    birthDate === undefined ||
    role === undefined ||
    tags === undefined
  ) {
    return { success: false, issues: c.issues };
  }

  const data: CreateUser = { email, password, name, birthDate, role, tags, acceptTerms: true };
  if (phone !== undefined) data.phone = phone;
  if (address !== undefined) data.address = address;
  return { success: true, data };
}

function parseInt(c: Collector, v: unknown, path: Path, min: number, max: number, fallback: number) {
  if (v === undefined) return fallback;
  if (typeof v !== "string" || !INTEGER.test(v)) return c.add(path, "Expected an integer");
  const n = Number(v);
  if (n < min || n > max) return c.add(path, `Expected ${min}-${max}`);
  return n;
}

export function listUsersQuery(input: unknown): ValidationResult<ListUsersQuery> {
  const c = new Collector();
  if (!isRecord(input)) {
    return { success: false, issues: [{ path: [], message: "Expected an object" }] };
  }
  const page = parseInt(c, input.page, ["page"], 1, Number.MAX_SAFE_INTEGER, 1);
  const limit = parseInt(c, input.limit, ["limit"], 1, 100, 20);
  const sort: SortField | undefined =
    input.sort === undefined ? "-createdAt" : c.oneOf(input.sort, ["sort"], sortFields);
  const role = input.role === undefined ? undefined : c.oneOf(input.role, ["role"], roles);
  const search = input.search === undefined ? undefined : c.string(input.search, ["search"], 1, 100);

  if (c.issues.length > 0 || page === undefined || limit === undefined || sort === undefined) {
    return { success: false, issues: c.issues };
  }
  const data: ListUsersQuery = { page, limit, sort };
  if (role !== undefined) data.role = role;
  if (search !== undefined) data.search = search;
  return { success: true, data };
}

export const baseline: ScenarioValidators = { createUser, listUsersQuery };
