import type { CreateUser, ListUsersQuery } from "./types.ts";

export interface ValidCase<T> {
  name: string;
  input: unknown;
  expected: T;
}

export interface InvalidCase {
  name: string;
  input: unknown;
  /** Paths that must appear among the reported issues. */
  expectedPaths: (string | number)[][];
}

const minimalUser = {
  email: "olena@example.com",
  password: "s3cretPass",
  name: "Olena",
  birthDate: "1995-04-12",
  acceptTerms: true,
};

const fullUser = {
  email: "  Taras.Shevchenko@Example.COM ",
  password: "Kobzar1814!",
  name: "  Taras Shevchenko ",
  birthDate: "1990-03-09",
  phone: "+380501234567",
  role: "admin",
  address: {
    country: "UA",
    city: "Kyiv",
    street: "Khreshchatyk 1",
    postalCode: "01001",
  },
  tags: ["beta", "newsletter"],
  acceptTerms: true,
};

export const createUserValid: ValidCase<CreateUser>[] = [
  {
    name: "minimal body gets defaults",
    input: minimalUser,
    expected: {
      email: "olena@example.com",
      password: "s3cretPass",
      name: "Olena",
      birthDate: new Date("1995-04-12T00:00:00.000Z"),
      role: "user",
      tags: [],
      acceptTerms: true,
    },
  },
  {
    name: "full body is normalised (trim, lower-case email, date)",
    input: fullUser,
    expected: {
      email: "taras.shevchenko@example.com",
      password: "Kobzar1814!",
      name: "Taras Shevchenko",
      birthDate: new Date("1990-03-09T00:00:00.000Z"),
      phone: "+380501234567",
      role: "admin",
      address: {
        country: "UA",
        city: "Kyiv",
        street: "Khreshchatyk 1",
        postalCode: "01001",
      },
      tags: ["beta", "newsletter"],
      acceptTerms: true,
    },
  },
  {
    name: "unknown keys are stripped",
    input: { ...minimalUser, isAdmin: true, id: 42 },
    expected: {
      email: "olena@example.com",
      password: "s3cretPass",
      name: "Olena",
      birthDate: new Date("1995-04-12T00:00:00.000Z"),
      role: "user",
      tags: [],
      acceptTerms: true,
    },
  },
];

export const createUserInvalid: InvalidCase[] = [
  { name: "body is not an object", input: "hello", expectedPaths: [[]] },
  { name: "body is null", input: null, expectedPaths: [[]] },
  {
    name: "required fields are missing",
    input: {},
    expectedPaths: [["email"], ["password"], ["name"], ["birthDate"], ["acceptTerms"]],
  },
  { name: "email has no domain", input: { ...minimalUser, email: "olena@" }, expectedPaths: [["email"]] },
  { name: "email is a number", input: { ...minimalUser, email: 42 }, expectedPaths: [["email"]] },
  { name: "password is too short", input: { ...minimalUser, password: "a1" }, expectedPaths: [["password"]] },
  { name: "password has no digit", input: { ...minimalUser, password: "onlyletters" }, expectedPaths: [["password"]] },
  {
    name: "password is longer than 72 characters (bcrypt limit)",
    input: { ...minimalUser, password: "a1".repeat(37) },
    expectedPaths: [["password"]],
  },
  { name: "name is blank after trim", input: { ...minimalUser, name: "   " }, expectedPaths: [["name"]] },
  { name: "birthDate has a wrong format", input: { ...minimalUser, birthDate: "12.04.1995" }, expectedPaths: [["birthDate"]] },
  { name: "birthDate is not a real day", input: { ...minimalUser, birthDate: "1995-02-30" }, expectedPaths: [["birthDate"]] },
  { name: "birthDate is in the future", input: { ...minimalUser, birthDate: "2999-01-01" }, expectedPaths: [["birthDate"]] },
  { name: "phone is not E.164", input: { ...minimalUser, phone: "050 123 45 67" }, expectedPaths: [["phone"]] },
  { name: "role is not in the enum", input: { ...minimalUser, role: "root" }, expectedPaths: [["role"]] },
  {
    name: "nested address field is invalid",
    input: { ...fullUser, address: { ...fullUser.address, country: "Ukraine" } },
    expectedPaths: [["address", "country"]],
  },
  {
    name: "nested address field is missing",
    input: { ...fullUser, address: { country: "UA", city: "Kyiv", street: "Khreshchatyk 1" } },
    expectedPaths: [["address", "postalCode"]],
  },
  { name: "tags item is empty", input: { ...minimalUser, tags: ["ok", ""] }, expectedPaths: [["tags", 1]] },
  {
    name: "too many tags",
    input: { ...minimalUser, tags: Array.from({ length: 11 }, (_, i) => `t${i}`) },
    expectedPaths: [["tags"]],
  },
  { name: "tags are not unique", input: { ...minimalUser, tags: ["a", "b", "a"] }, expectedPaths: [["tags"]] },
  { name: "terms not accepted", input: { ...minimalUser, acceptTerms: false }, expectedPaths: [["acceptTerms"]] },
  {
    name: "several errors are all reported",
    input: { ...minimalUser, email: "nope", role: "root", tags: [""] },
    expectedPaths: [["email"], ["role"], ["tags", 0]],
  },
];

export const listUsersQueryValid: ValidCase<ListUsersQuery>[] = [
  {
    name: "empty query gets defaults",
    input: {},
    expected: { page: 1, limit: 20, sort: "-createdAt" },
  },
  {
    name: "strings are coerced to numbers",
    input: { page: "3", limit: "50", sort: "name", role: "admin", search: "  shev " },
    expected: { page: 3, limit: 50, sort: "name", role: "admin", search: "shev" },
  },
  {
    name: "unknown query params are stripped",
    input: { page: "2", utm_source: "mail" },
    expected: { page: 2, limit: 20, sort: "-createdAt" },
  },
];

export const listUsersQueryInvalid: InvalidCase[] = [
  { name: "page is not a number", input: { page: "abc" }, expectedPaths: [["page"]] },
  { name: "page is zero", input: { page: "0" }, expectedPaths: [["page"]] },
  { name: "page is fractional", input: { page: "1.5" }, expectedPaths: [["page"]] },
  { name: "limit is above 100", input: { limit: "500" }, expectedPaths: [["limit"]] },
  { name: "sort is not allowed", input: { sort: "password" }, expectedPaths: [["sort"]] },
  { name: "role is not in the enum", input: { role: "root" }, expectedPaths: [["role"]] },
  { name: "search is blank", input: { search: "  " }, expectedPaths: [["search"]] },
];
