export function validateEnvironment(config: Record<string, unknown>) {
  if (config.NODE_ENV === "production") {
    const secret = config.JWT_ACCESS_SECRET;
    if (
      typeof secret !== "string" ||
      secret.length < 32 ||
      /replace|example|change.?me|default/i.test(secret)
    ) {
      throw new Error(
        "JWT_ACCESS_SECRET must be a unique random value of at least 32 characters in production",
      );
    }
  }

  return config;
}
