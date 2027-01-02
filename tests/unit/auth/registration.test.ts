import { expect, test } from "vitest";
import { parseRegistration } from "@/modules/auth/domain/registration";

const input = {
  email: "user@example.com",
  firstname: "Ana",
  lastname: "Pérez",
  password: "Secret123",
};

test("normalizes identity, preserves password, and only forwards allowed fields", () => {
  expect(
    parseRegistration({
      email: " USER@example.com ",
      firstname: " Ana ",
      lastname: " Pérez ",
      password: " Secret123 ",
      role: "admin",
    }),
  ).toStrictEqual({
    email: "user@example.com",
    firstname: "Ana",
    lastname: "Pérez",
    password: " Secret123 ",
  });
});

test.each([
  null,
  {},
  { ...input, firstname: " " },
  { ...input, email: "bad-email" },
])("rejects missing or malformed data: %j", (value) => {
  expect(() => parseRegistration(value)).toThrow();
});

test("accepts a password at the API limit", () => {
  const password = "A1" + "a".repeat(126);
  expect(parseRegistration({ ...input, password }).password).toBe(password);
});

test.each([
  ["too short", "short1A"],
  ["without uppercase", "lowercase123"],
  ["without lowercase", "UPPERCASE123"],
  ["without numbers", "NoNumbersHere"],
  ["too long", "A1" + "a".repeat(127)],
])("rejects a password %s", (_reason, password) => {
  expect(() => parseRegistration({ ...input, password })).toThrow();
});
