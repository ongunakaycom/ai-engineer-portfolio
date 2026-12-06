import { describe, expect, it } from "vitest";
import {
  validateLogin,
  validateQuestion,
  validateRegistration,
} from "../lib/validation";

describe("question validation", () => {
  it("rejects empty and short questions", () => {
    expect(validateQuestion("")).not.toBeNull();
    expect(validateQuestion("hi")).not.toBeNull();
  });

  it("accepts a normal question", () => {
    expect(validateQuestion("What Kubernetes experience does Ongun have?")).toBeNull();
  });

  it("rejects questions above the limit", () => {
    expect(validateQuestion("a".repeat(501))).not.toBeNull();
  });
});

describe("registration validation", () => {
  const valid = {
    email: "engineer@example.com",
    password: "correct-horse-battery",
  };

  it("accepts a valid registration", () => {
    expect(validateRegistration(valid)).toEqual({});
  });

  it("rejects invalid emails", () => {
    expect(validateRegistration({ ...valid, email: "not-an-email" }).email).toBeDefined();
  });

  it("enforces the password minimum", () => {
    expect(validateRegistration({ ...valid, password: "short" }).password).toBeDefined();
  });

  it("enforces the password maximum", () => {
    expect(validateRegistration({ ...valid, password: "a".repeat(129) }).password).toBeDefined();
  });

  it("limits display names", () => {
    expect(validateRegistration({ ...valid, name: "a".repeat(81) }).name).toBeDefined();
  });
});

describe("login validation", () => {
  it("requires an email and password", () => {
    const errors = validateLogin({ email: "", password: "" });
    expect(errors.email).toBeDefined();
    expect(errors.password).toBeDefined();
  });

  it("accepts valid credentials", () => {
    expect(validateLogin({ email: "a@b.co", password: "x" })).toEqual({});
  });
});
