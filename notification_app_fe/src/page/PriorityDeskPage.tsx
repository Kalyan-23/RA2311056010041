import React from "react";
import { useSearchParams } from "react-router-dom";
import { log } from "../../../logging_middleware/logger";
import { LiveFeedControls } from "../component/LiveFeedControls";
import { SignalShell } from "../component/SignalShell";
import { useNotificationsData } from "../hook/useNotificationsData";
import { useSeenRegistry } from "../state/SeenRegistry";
import { readNumericQuery } from "../utils/queryState";
import type { FeedFilter } from "../utils/notificationShapes";

const defaultLimit = 3;
const defaultTopCount = 9;

export function PriorityDeskPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { hasSeen, markManySeen } = useSeenRegistry();
  const [autoRefreshEnabled, setAutoRefreshEnabled] = React.useState(true);
  const activeFilter = (searchParams.get("type") as FeedFilter | null) ?? "All";
  const page = readNumericQuery(searchParams.get("page"), 1);
  const limit = readNumericQuery(searchParams.get("limit"), defaultLimit);
  const topCount = readNumericQuery(searchParams.get("top"), defaultTopCount);
  const safeFilter: FeedFilter = ["All", "Event", "Result", "Placement"].includes(activeFilter)
    ? activeFilter
    : "All";

  React.useEffect(() => {
    log("frontend", "info", "page", "PriorityDeskPage mounted.");

    return () => {
      log("frontend", "info", "page", "PriorityDeskPage unmounted.");
    };
  }, []);

  const viewModel = useNotificationsData({
    activeFilter: safeFilter,
    limit,
    page,
    priorityCount: topCount,
    autoRefreshEnabled,
    viewMode: "priority",
  });

  const unreadCount = viewModel.matchingSignals.filter((signal) => !hasSeen(signal.signalId)).length;
  const readCount = viewModel.matchingSignals.length - unreadCount;

  React.useEffect(() => {
    if (page > viewModel.pageCount) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set("page", String(viewModel.pageCount));
      setSearchParams(nextParams, { replace: true });
    }
  }, [page, searchParams, setSearchParams, viewModel.pageCount]);

  const rewriteParams = (nextValues: { filter?: FeedFilter; page?: number; limit?: number; top?: number }) => {
    const nextParams = new URLSearchParams(searchParams);
    const nextFilter = nextValues.filter ?? safeFilter;
    const nextPage = nextValues.page ?? page;
    const nextLimit = nextValues.limit ?? limit;
    const nextTopCount = nextValues.top ?? topCount;

    nextParams.set("type", nextFilter);
    nextParams.set("page", String(nextPage));
    nextParams.set("limit", String(nextLimit));
    nextParams.set("top", String(nextTopCount));
    setSearchParams(nextParams);
  };

  return (
    <SignalShell
      eyebrow="Priority Inbox"
      heading="A ranked desk for urgent campus updates"
      description="Placement announcements rise to the top, result alerts follow next, and events remain visible without overwhelming high-value academic signals."
      records={viewModel.records}
      unreadCount={unreadCount}
      readCount={readCount}
      loading={viewModel.loading}
      errorText={viewModel.errorText}
      noticeText={viewModel.noticeText}
      usedFallback={viewModel.usedFallback}
      lastUpdatedAt={viewModel.lastUpdatedAt}
      page={page}
      pageCount={viewModel.pageCount}
      limit={limit}
      totalCount={viewModel.totalCount}
      onPageChange={(nextPage) => rewriteParams({ page: nextPage })}
      onRefresh={() => {
        log("frontend", "info", "page", "Manual refresh requested from priority page.");
        void viewModel.reloadSignals();
      }}
      onMarkVisibleRead={() => {
        log("frontend", "info", "page", "Bulk read action triggered on priority page.");
        markManySeen(viewModel.records.map((signal) => signal.signalId));
      }}
      emphasizePriority
      controlsSlot={
        <LiveFeedControls
          activeFilter={safeFilter}
          activeLimit={limit}
          activeTopCount={topCount}
          autoRefreshEnabled={autoRefreshEnabled}
          limitOptions={[3, 6, 9]}
          limitLabel="Priority page size"
          topLabel="Priority inbox size"
          topCountOptions={[3, 6, 9, 12]}
          onFilterChange={(filter) => rewriteParams({ filter, page: 1 })}
          onLimitChange={(nextLimit) => {
            log("frontend", "info", "page", `Priority page size changed to ${nextLimit}.`);
            rewriteParams({ limit: nextLimit, page: 1 });
          }}
          onTopCountChange={(nextTopCount) => {
            log("frontend", "info", "page", `Priority top count changed to ${nextTopCount}.`);
            rewriteParams({ top: nextTopCount, page: 1 });
          }}
          onAutoRefreshChange={setAutoRefreshEnabled}
        />
      }
    />
  );
}
