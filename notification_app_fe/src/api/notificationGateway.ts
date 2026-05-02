import { log } from "../../../logging_middleware/logger";
import { mockNotificationReservoir } from "./mockNotificationReservoir";
import type { CampusSignal, FeedSnapshot, NotificationKind } from "../utils/notificationShapes";

const endpointUrl =
  import.meta.env.VITE_NOTIFICATION_API_URL ??
  "http://20.207.122.201/evaluation-service/notifications";
const authHeader = import.meta.env.VITE_NOTIFICATION_AUTH_HEADER;
const allowedKinds: NotificationKind[] = ["Event", "Result", "Placement"];

function pickFirstText(record: Record<string, unknown>, keys: string[]): string | undefined {
  for (const key of keys) {
    const value = record[key];

    if (typeof value === "string" && value.trim().length > 0) {
      return value.trim();
    }
  }

  return undefined;
}

function inferKind(rawValue: unknown): NotificationKind {
  const lowered = String(rawValue ?? "").trim().toLowerCase();

  if (lowered.includes("placement")) {
    return "Placement";
  }

  if (lowered.includes("result")) {
    return "Result";
  }

  return "Event";
}

function normalizeRecord(record: Record<string, unknown>, index: number): CampusSignal {
  const signalType = inferKind(
    record.type ?? record.category ?? record.notificationType ?? record.kind,
  );
  const messageText =
    pickFirstText(record, ["message", "title", "description", "content", "body"]) ??
    `${signalType} notification received from upstream feed.`;
  const issuedAt =
    pickFirstText(record, ["timestamp", "createdAt", "time", "date", "publishedAt"]) ??
    new Date().toISOString();
  const signalId =
    pickFirstText(record, ["id", "_id", "notificationId", "uuid"]) ??
    `${signalType.toLowerCase()}-${index}-${issuedAt}`;
  const originLabel =
    pickFirstText(record, ["source", "origin", "publisher"]) ?? "remote-feed";

  return {
    signalId,
    signalType: allowedKinds.includes(signalType) ? signalType : "Event",
    messageText,
    issuedAt,
    originLabel,
  };
}

function unwrapCollection(payload: unknown): Record<string, unknown>[] {
  if (Array.isArray(payload)) {
    return payload.filter(
      (entry): entry is Record<string, unknown> => typeof entry === "object" && entry !== null,
    );
  }

  if (typeof payload === "object" && payload !== null) {
    const candidateGroups = [
      (payload as Record<string, unknown>).notifications,
      (payload as Record<string, unknown>).data,
      (payload as Record<string, unknown>).items,
      (payload as Record<string, unknown>).results,
    ];

    for (const group of candidateGroups) {
      if (Array.isArray(group)) {
        return group.filter(
          (entry): entry is Record<string, unknown> => typeof entry === "object" && entry !== null,
        );
      }
    }
  }

  return [];
}

export async function fetchCampusSignals(): Promise<FeedSnapshot> {
  log("frontend", "info", "api", `Requesting notifications from ${endpointUrl}.`);

  try {
    const response = await fetch(endpointUrl, {
      method: "GET",
      headers: {
        Accept: "application/json",
        ...(authHeader ? { Authorization: authHeader } : {}),
      },
    });

    if (!response.ok) {
      throw new Error(`Notification fetch failed with status ${response.status}.`);
    }

    const payload: unknown = await response.json();
    const normalized = unwrapCollection(payload).map((record, index) => normalizeRecord(record, index));

    log("frontend", "info", "api", `Fetched ${normalized.length} notifications from remote feed.`);

    return {
      signals: normalized,
      usedFallback: false,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown API failure";
    log("frontend", "warn", "api", `Remote fetch unavailable. Falling back to demo feed. ${message}`);

    return {
      signals: mockNotificationReservoir,
      usedFallback: true,
      noticeText:
        "Live notifications require authorization on the provided endpoint, so demo records are shown locally.",
    };
  }
}
