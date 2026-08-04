import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { loadEnvFile } from "node:process";
import { fileURLToPath } from "node:url";

const environmentFilePath = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../../.env",
);

if (existsSync(environmentFilePath)) {
  loadEnvFile(environmentFilePath);
}

const readRequiredValue = (name: string): string => {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(
      `${name} must be set in e2e/.env or the execution environment`,
    );
  }
  return value;
};

const readBoolean = (name: string): boolean => {
  const value = readRequiredValue(name).toLowerCase();
  if (value === "true") {
    return true;
  }
  if (value === "false") {
    return false;
  }
  throw new Error(`${name} must be either true or false`);
};

const readPositiveInteger = (name: string): number => {
  const value = Number(readRequiredValue(name));
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`${name} must be a positive integer`);
  }
  return value;
};

export const e2eEnvironment = Object.freeze({
  headless: readBoolean("HEADLESS"),
  timezoneId: readRequiredValue("TIMEZONE_ID"),
  defaultTimeoutMilliseconds:
    readPositiveInteger("DEFAULT_TIMEOUT_SECONDS") * 1_000,
});
