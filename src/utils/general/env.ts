/**
 * General environment utilities
 * Handles environment variable parsing
 */

/**
 * Parse environment variables with type conversion
 */
export function parseEnvVar<T>(
  key: string,
  defaultValue: T,
  type: "string" | "number" | "boolean"
): T {
  const value = process.env[key];

  if (value === undefined) {
    return defaultValue;
  }

  switch (type) {
    case "number":
      const num = Number(value);
      return (isNaN(num) ? defaultValue : num) as T;
    case "boolean":
      return (value.toLowerCase() === "true") as T;
    case "string":
    default:
      return value as T;
  }
}
