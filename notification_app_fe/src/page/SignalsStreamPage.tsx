import React from "react";
import { useSearchParams } from "react-router-dom";
import { log } from "../../../logging_middleware/logger";
import { LiveFeedControls } from "../component/LiveFeedControls";
import { SignalShell } from "../component/SignalShell";
import { useNotificationsData } from "../hook/useNotificationsData";
import { useSeenRegistry } from "../state/SeenRegistry";
import { readNumericQuery } from "../utils/queryState";
import type { FeedFilter } from "../utils/notificationShapes";

const defaultLimit = 4;

export function SignalsStreamPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { hasSeen, markManySeen } = useSeenRegistry();
  const [autoRefreshEnabled, setAutoRefreshEnabled] = React.useState(false);
  const activeFilter = (searchParams.get("type") as FeedFilter | null) ?? "All";
  const page = readNumericQuery(searchParams.get("page"), 1);
  const limit = readNumericQuery(searchParams.get("limit"), defaultLimit);
  const safeFilter: FeedFilter = ["All", "Event", "Result", "Placement"].includes(activeFilter)
    ? activeFilter
    : "All";

  React.useEffect(() => {
    log("frontend", "info", "page", "SignalsStreamPage mounted.");

    return () => {
      log("frontend", "info", "page", "SignalsStreamPage unmounted.");
    };
  }, []);

  const viewModel = useNotificationsData({
    activeFilter: safeFilter,
    limit,
    page,
    autoRefreshEnabled,
    viewMode: "stream",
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

  const rewriteParams = (nextValues: { filter?: FeedFilter; page?: number; limit?: number }) => {
    const nextParams = new URLSearchParams(searchParams);
    const nextFilter = nextValues.filter ?? safeFilter;
    const nextPage = nextValues.page ?? page;
    const nextLimit = nextValues.limit ?? limit;

    nextParams.set("type", nextFilter);
    nextParams.set("page", String(nextPage));
    nextParams.set("limit", String(nextLimit));
    setSearchParams(nextParams);
  };

  return (
    <SignalShell
      eyebrow="Campus Stream"
      heading="Every student alert in one readable feed"
      description="Track events, exam updates, and placement movement through a clean campus bulletin board with persistent read status."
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
        log("frontend", "info", "page", "Manual refresh requested from stream page.");
        void viewModel.reloadSignals();
      }}
      onMarkVisibleRead={() => {
        log("frontend", "info", "page", "Bulk read action triggered on stream page.");
        markManySeen(viewModel.records.map((signal) => signal.signalId));
      }}
      controlsSlot={
        <LiveFeedControls
          activeFilter={safeFilter}
          activeLimit={limit}
          autoRefreshEnabled={autoRefreshEnabled}
          limitOptions={[4, 6, 8]}
          limitLabel="Page size"
          onFilterChange={(filter) => rewriteParams({ filter, page: 1 })}
          onLimitChange={(nextLimit) => {
            log("frontend", "info", "page", `Stream page size changed to ${nextLimit}.`);
            rewriteParams({ limit: nextLimit, page: 1 });
          }}
          onAutoRefreshChange={setAutoRefreshEnabled}
        />
      }
    />
  );
}
