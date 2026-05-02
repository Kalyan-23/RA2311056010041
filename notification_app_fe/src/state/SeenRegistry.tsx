import React from "react";
import { log } from "../../../logging_middleware/logger";

interface SeenRegistryShape {
  seenIds: Set<string>;
  markSeen: (signalId: string) => void;
  markManySeen: (signalIds: string[]) => void;
  hasSeen: (signalId: string) => boolean;
}

const SeenRegistryContext = React.createContext<SeenRegistryShape | null>(null);
const storageKey = "campus-notification-seen";

function readStoredIds(): string[] {
  try {
    const rawValue = window.localStorage.getItem(storageKey);

    if (!rawValue) {
      return [];
    }

    const parsed = JSON.parse(rawValue);
    return Array.isArray(parsed) ? parsed.filter((entry): entry is string => typeof entry === "string") : [];
  } catch {
    return [];
  }
}

export function SeenRegistryProvider({ children }: { children: React.ReactNode }) {
  const [seenIds, setSeenIds] = React.useState<Set<string>>(() => new Set<string>());

  React.useEffect(() => {
    const initialSet = new Set(readStoredIds());
    setSeenIds(initialSet);
    log("frontend", "info", "state", `Loaded ${initialSet.size} seen notifications from storage.`);
  }, []);

  const markSeen = React.useCallback((signalId: string) => {
    setSeenIds((currentSet) => {
      if (currentSet.has(signalId)) {
        return currentSet;
      }

      const nextSet = new Set(currentSet);
      nextSet.add(signalId);
      window.localStorage.setItem(storageKey, JSON.stringify([...nextSet]));
      log("frontend", "info", "state", `Marked notification ${signalId} as seen.`);
      return nextSet;
    });
  }, []);

  const markManySeen = React.useCallback((signalIds: string[]) => {
    setSeenIds((currentSet) => {
      const nextSet = new Set(currentSet);
      let addedCount = 0;

      signalIds.forEach((signalId) => {
        if (!nextSet.has(signalId)) {
          nextSet.add(signalId);
          addedCount += 1;
        }
      });

      if (addedCount === 0) {
        return currentSet;
      }

      window.localStorage.setItem(storageKey, JSON.stringify([...nextSet]));
      log("frontend", "info", "state", `Marked ${addedCount} notifications as seen in bulk.`);
      return nextSet;
    });
  }, []);

  const hasSeen = React.useCallback((signalId: string) => seenIds.has(signalId), [seenIds]);

  const value = React.useMemo(
    () => ({
      seenIds,
      markSeen,
      markManySeen,
      hasSeen,
    }),
    [hasSeen, markManySeen, markSeen, seenIds],
  );

  return <SeenRegistryContext.Provider value={value}>{children}</SeenRegistryContext.Provider>;
}

export function useSeenRegistry(): SeenRegistryShape {
  const context = React.useContext(SeenRegistryContext);

  if (!context) {
    throw new Error("useSeenRegistry must be used inside SeenRegistryProvider.");
  }

  return context;
}
