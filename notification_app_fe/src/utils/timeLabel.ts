export function buildTimeLabel(rawTimestamp: string): string {
  const parsed = new Date(rawTimestamp);

  if (Number.isNaN(parsed.getTime())) {
    return "Unknown schedule";
  }

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsed);
}

