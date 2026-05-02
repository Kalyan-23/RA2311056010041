import { Stack, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import { log } from "../../../logging_middleware/logger";
import type { FeedFilter } from "../utils/notificationShapes";

interface FilterRailProps {
  activeFilter: FeedFilter;
  onFilterChange: (filter: FeedFilter) => void;
}

const filterChoices: FeedFilter[] = ["All", "Event", "Result", "Placement"];

export function FilterRail({ activeFilter, onFilterChange }: FilterRailProps) {
  return (
    <Stack spacing={1.25}>
      <Typography variant="subtitle2" sx={{ color: "text.secondary", fontWeight: 700 }}>
        Notification filter
      </Typography>
      <ToggleButtonGroup
        exclusive
        color="primary"
        value={activeFilter}
        onChange={(_, nextValue: FeedFilter | null) => {
          if (!nextValue) {
            return;
          }

          log("frontend", "info", "component", `Filter changed to ${nextValue}.`);
          onFilterChange(nextValue);
        }}
        sx={{
          flexWrap: "wrap",
          gap: 1,
          "& .MuiToggleButton-root": {
            borderRadius: "999px !important",
            border: "1px solid rgba(138, 59, 18, 0.18) !important",
            px: 2,
          },
        }}
      >
        {filterChoices.map((choice) => (
          <ToggleButton key={choice} value={choice}>
            {choice}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Stack>
  );
}

