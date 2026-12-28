import { validateEnvironment } from "./validate-env";

describe("validateEnvironment", () => {
  it("rejects missing or weak JWT secrets in production", () => {
    expect(() => validateEnvironment({ NODE_ENV: "production" })).toThrow(
      "JWT_ACCESS_SECRET must be a unique random value of at least 32 characters in production",
    );
    expect(() =>
      validateEnvironment({
        NODE_ENV: "production",
        JWT_ACCESS_SECRET: "replace-with-a-random-secret-of-at-least-32-characters",
      }),
    ).toThrow("JWT_ACCESS_SECRET must be a unique random value of at least 32 characters in production");
    expect(() =>
      validateEnvironment({ NODE_ENV: "production", JWT_ACCESS_SECRET: "short" }),
    ).toThrow("JWT_ACCESS_SECRET must be a unique random value of at least 32 characters in production");
  });

  it("accepts a sufficiently long non-placeholder production secret", () => {
    const config = {
      NODE_ENV: "production",
      JWT_ACCESS_SECRET: "a-unique-random-production-secret-value-123",
    };
    expect(validateEnvironment(config)).toBe(config);
  });

  it("does not block local development using the example environment", () => {
    const config = {
      NODE_ENV: "development",
      JWT_ACCESS_SECRET: "replace-with-a-random-secret-of-at-least-32-characters",
    };
    expect(validateEnvironment(config)).toBe(config);
  });
});
