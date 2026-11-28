import {
  getDashboardUrl,
  getErrorMessage,
  getPasswordStrength,
  validateLogin,
  validateSignup,
} from "./authUtils";

describe("validateLogin", () => {
  test("reports all missing fields", () => {
    const errors = validateLogin({ email: "", password: "" });
    expect(errors.email).toMatch(/required/i);
    expect(errors.password).toMatch(/required/i);
  });

  test("reports an invalid email", () => {
    const errors = validateLogin({ email: "not-an-email", password: "secret123" });
    expect(errors.email).toMatch(/valid email/i);
    expect(errors.password).toBeUndefined();
  });

  test("accepts valid credentials", () => {
    expect(validateLogin({ email: "user@example.com", password: "secret123" })).toEqual({});
  });
});

describe("validateSignup", () => {
  const valid = {
    username: "investor_1",
    email: "user@example.com",
    password: "secure123",
    confirmPassword: "secure123",
  };

  test("reports every empty field", () => {
    const errors = validateSignup({});
    expect(Object.keys(errors)).toEqual([
      "username",
      "email",
      "password",
      "confirmPassword",
    ]);
  });

  test("rejects invalid usernames", () => {
    expect(validateSignup({ ...valid, username: "ab" }).username).toMatch(/3-30/);
    expect(validateSignup({ ...valid, username: "bad name!" }).username).toBeDefined();
  });

  test("requires a letter and a number in the password", () => {
    expect(validateSignup({ ...valid, password: "password" }).password).toMatch(/number/i);
    expect(validateSignup({ ...valid, password: "12345678" }).password).toMatch(/letter/i);
  });

  test("rejects mismatched confirmation", () => {
    const errors = validateSignup({ ...valid, confirmPassword: "different123" });
    expect(errors.confirmPassword).toMatch(/do not match/i);
  });

  test("accepts valid details", () => {
    expect(validateSignup(valid)).toEqual({});
  });
});

describe("getPasswordStrength", () => {
  test("returns no score for an empty password", () => {
    expect(getPasswordStrength("").score).toBe(0);
  });

  test("rates a long mixed password as strong", () => {
    expect(getPasswordStrength("Str0ng!Passphrase")).toEqual({
      score: 4,
      label: "Strong",
      tone: "strong",
    });
  });
});

describe("getDashboardUrl", () => {
  test("points to the dashboard root by default", () => {
    expect(getDashboardUrl()).toBe("http://localhost:3001");
  });

  test("appends a requested dashboard path", () => {
    expect(getDashboardUrl("/orders")).toBe("http://localhost:3001/orders");
  });
});

describe("getErrorMessage", () => {
  test("uses the server message when available", () => {
    expect(
      getErrorMessage({ response: { data: { message: "Invalid email or password." } } })
    ).toBe("Invalid email or password.");
  });

  test("falls back to a friendly network message", () => {
    expect(getErrorMessage(new Error("Network Error"))).toMatch(/unable to connect/i);
  });
});
