/**
 * Reads a required environment variable.
 *
 * @param name The name of the environment variable.
 * @returns The value of the environment variable.
 * @throws If the environment variable is not set or empty.
 */
export function variable(name: string): string {
  const value = process.env[name];
  if (value === undefined || value === "") {
    throw new Error(`The environment variable ${name} is not set.`);
  }
  return value;
}
