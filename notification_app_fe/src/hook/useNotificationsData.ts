import React from "react";
import { log } from "../../../logging_middleware/logger";
import { fetchCampusSignals } from "../api/notificationGateway";
import { rankCampusSignals, slicePage } from "../utils/notificationRanking";
import type { CampusSignal, FeedFilter } from "../utils/notificationShapes";

interface UseNotificationsDataOptions {
  activeFilter: FeedFilter;
  limit: number;
  page: number;
  priorityCount?: number;
  autoRefreshEnabled?: boolean;
  refreshIntervalMs?: number;
  viewMode: "stream" | "priority";
}

interface NotificationsViewModel {
  loading: boolean;
  errorText: string | null;
  records: CampusSignal[];
  matchingSignals: CampusSignal[];
  totalCount: number;
  pageCount: number;
  noticeText: string | null;
  usedFallback: boolean;
  lastUpdatedAt: string | null;
  reloadSignals: () => Promise<void>;
}

export function useNotificationsData({
  activeFilter,
  limit,
  page,
  priorityCount = 5,
  autoRefreshEnabled = false,
  refreshIntervalMs = 30000,
  viewMode,
}: UseNotificationsDataOptions): NotificationsViewModel {
  const [loading, setLoading] = React.useState(true);
  const [errorText, setErrorText] = React.useState<string | null>(null);
  const [noticeText, setNoticeText] = React.useState<string | null>(null);
  const [usedFallback, setUsedFallback] = React.useState(false);
  const [allSignals, setAllSignals] = React.useState<CampusSignal[]>([]);
  const [lastUpdatedAt, setLastUpdatedAt] = React.useState<string | null>(null);

  const loadSignals = React.useCallback(
    async (loadReason: "initial" | "manual" | "poll") => {
      try {
        if (loadReason === "initial") {
          setLoading(true);
        }

        setErrorText(null);
        log("frontend", "info", "hook", `Loading notifications for ${viewMode} view via ${loadReason}.`);
        const snapshot = await fetchCampusSignals();
        setAllSignals(snapshot.signals);
        setNoticeText(snapshot.noticeText ?? null);
        setUsedFallback(snapshot.usedFallback);
        setLastUpdatedAt(new Date().toISOString());
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unable to load notifications.";
        setErrorText(message);
        log("frontend", "error", "hook", `Notification hook failed: ${message}`);
      } finally {
        if (loadReason === "initial") {
          setLoading(false);
        }
      }
    },
    [viewMode],
  );

  React.useEffect(() => {
    let cancelled = false;

    loadSignals("initial");

    return () => {
      cancelled = true;
      log("frontend", "info", "hook", `Disposed notification loader for ${viewMode} view.`);
    };
  }, [loadSignals, viewMode]);

  React.useEffect(() => {
    if (!autoRefreshEnabled) {
      return;
    }

    log("frontend", "info", "hook", `Enabled auto refresh for ${viewMode} every ${refreshIntervalMs}ms.`);
    const timerId = window.setInterval(() => {
      void loadSignals("poll");
    }, refreshIntervalMs);

    return () => {
      window.clearInterval(timerId);
      log("frontend", "info", "hook", `Disabled auto refresh for ${viewMode}.`);
    };
  }, [autoRefreshEnabled, loadSignals, refreshIntervalMs, viewMode]);

  const filteredSignals = React.useMemo(() => {
    if (activeFilter === "All") {
      return allSignals;
    }

    return allSignals.filter((signal) => signal.signalType === activeFilter);
  }, [activeFilter, allSignals]);

  const shapedSignals = React.useMemo(() => {
    if (viewMode === "priority") {
      return [...filteredSignals].sort(rankCampusSignals).slice(0, priorityCount);
    }

    return [...filteredSignals].sort(
      (left, right) => new Date(right.issuedAt).getTime() - new Date(left.issuedAt).getTime(),
    );
  }, [filteredSignals, priorityCount, viewMode]);

  const pageCount = Math.max(1, Math.ceil(shapedSignals.length / limit));
  const records = React.useMemo(() => slicePage(shapedSignals, page, limit), [limit, page, shapedSignals]);

  return {
    loading,
    errorText,
    records,
    matchingSignals: shapedSignals,
    totalCount: shapedSignals.length,
    pageCount,
    noticeText,
    usedFallback,
    lastUpdatedAt,
    reloadSignals: async () => {
      await loadSignals("manual");
    },
  };
}
