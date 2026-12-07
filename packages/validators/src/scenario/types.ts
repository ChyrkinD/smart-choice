/**
 * Reference scenario: the request data a typical REST API validates most often.
 *
 * Two endpoints of a "users" resource:
 * - `POST /users`: a JSON body with strings, formats, a nested object,
 *   an array, an enum, defaults, a date that must be transformed, and
 *   unknown keys that must be stripped (mass-assignment protection).
 * - `GET /users`: query parameters, which always arrive as strings and must be
 *   coerced to numbers, checked against enums and given defaults.
 *
 * Every validator in this package implements the same rules, so the libraries
 * are compared on identical input. The rules are described in ../../README.md.
 */

export const roles = ["user", "admin"] as const;
export type Role = (typeof roles)[number];

export const sortFields = ["createdAt", "-createdAt", "name", "-name"] as const;
export type SortField = (typeof sortFields)[number];

export interface Address {
  /** ISO 3166-1 alpha-2, upper case, e.g. "UA". */
  country: string;
  city: string;
  street: string;
  postalCode: string;
}

/** `POST /users` body after successful validation. */
export interface CreateUser {
  /** Trimmed and lower-cased. */
  email: string;
  password: string;
  /** Trimmed. */
  name: string;
  /** Parsed from "YYYY-MM-DD" (UTC midnight). */
  birthDate: Date;
  phone?: string;
  /** Defaults to "user". */
  role: Role;
  address?: Address;
  /** Defaults to []. */
  tags: string[];
  acceptTerms: true;
}

/** `GET /users` query after successful validation. */
export interface ListUsersQuery {
  /** Defaults to 1. */
  page: number;
  /** Defaults to 20. */
  limit: number;
  /** Defaults to "-createdAt". */
  sort: SortField;
  role?: Role;
  search?: string;
}

export interface ValidationIssue {
  /** Path to the invalid value, e.g. ["address", "country"] or ["tags", 2]. */
  path: (string | number)[];
  message: string;
}

export type ValidationResult<T> =
  | { success: true; data: T }
  | { success: false; issues: ValidationIssue[] };

/** What each library adapter must provide. */
export interface ScenarioValidators {
  createUser(input: unknown): ValidationResult<CreateUser>;
  listUsersQuery(input: unknown): ValidationResult<ListUsersQuery>;
}
