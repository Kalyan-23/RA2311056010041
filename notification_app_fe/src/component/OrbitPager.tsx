import { Pagination, Stack, Typography } from "@mui/material";
import { log } from "../../../logging_middleware/logger";

interface OrbitPagerProps {
  page: number;
  pageCount: number;
  limit: number;
  totalCount: number;
  onPageChange: (page: number) => void;
}

export function OrbitPager({ page, pageCount, limit, totalCount, onPageChange }: OrbitPagerProps) {
  return (
    <Stack
      direction={{ xs: "column", sm: "row" }}
      alignItems={{ xs: "flex-start", sm: "center" }}
      justifyContent="space-between"
      spacing={2}
      sx={{ mt: 1 }}
    >
      <Typography variant="body2" sx={{ color: "text.secondary" }}>
        Showing up to {limit} notifications per page across {totalCount} matching records.
      </Typography>
      <Pagination
        color="primary"
        page={page}
        count={pageCount}
        onChange={(_, nextPage) => {
          log("frontend", "info", "component", `Pagination moved to page ${nextPage}.`);
          onPageChange(nextPage);
        }}
      />
    </Stack>
  );
}

