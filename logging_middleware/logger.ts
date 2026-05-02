export type LogStack = "frontend";
export type LogLevel = "debug" | "info" | "warn" | "error";
export type LogPackage = "api" | "component" | "hook" | "page" | "state" | "style";

const allowedStacks: LogStack[] = ["frontend"];
const allowedPackages: LogPackage[] = ["api", "component", "hook", "page", "state", "style"];

function isAllowedStack(candidate: string): candidate is LogStack {
  return allowedStacks.includes(candidate as LogStack);
}

function isAllowedPackage(candidate: string): candidate is LogPackage {
  return allowedPackages.includes(candidate as LogPackage);
}

export function log(
  stack: LogStack,
  level: LogLevel,
  packageName: LogPackage,
  message: string,
): void {
  if (!isAllowedStack(stack)) {
    throw new Error(`Unsupported stack "${stack}" supplied to logger.`);
  }

  if (!isAllowedPackage(packageName)) {
    throw new Error(`Unsupported package "${packageName}" supplied to logger.`);
  }

  const timeMark = new Date().toISOString();
  const line = `[${timeMark}] [${stack}] [${packageName}] [${level.toUpperCase()}] ${message}`;

  if (level === "error") {
    console.error(line);
    return;
  }

  if (level === "warn") {
    console.warn(line);
    return;
  }

  if (level === "debug") {
    console.debug(line);
    return;
  }

  console.info(line);
}

