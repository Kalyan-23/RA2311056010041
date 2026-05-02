import type { CampusSignal } from "./notificationShapes";

const rankWeight: Record<CampusSignal["signalType"], number> = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

export function rankCampusSignals(left: CampusSignal, right: CampusSignal): number {
  const weightGap = rankWeight[right.signalType] - rankWeight[left.signalType];

  if (weightGap !== 0) {
    return weightGap;
  }

  const leftStamp = new Date(left.issuedAt).getTime();
  const rightStamp = new Date(right.issuedAt).getTime();

  return rightStamp - leftStamp;
}

export function slicePage<T>(records: T[], page: number, limit: number): T[] {
  const safePage = Math.max(page, 1);
  const safeLimit = Math.max(limit, 1);
  const startIndex = (safePage - 1) * safeLimit;

  return records.slice(startIndex, startIndex + safeLimit);
}

