import AutorenewRoundedIcon from "@mui/icons-material/AutorenewRounded";
import TuneRoundedIcon from "@mui/icons-material/TuneRounded";
import {
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Switch,
  Typography,
} from "@mui/material";
import { log } from "../../../logging_middleware/logger";
import { FilterRail } from "./FilterRail";
import type { FeedFilter } from "../utils/notificationShapes";

interface LiveFeedControlsProps {
  activeFilter: FeedFilter;
  activeLimit: number;
  activeTopCount?: number;
  autoRefreshEnabled: boolean;
  limitOptions: number[];
  onFilterChange: (filter: FeedFilter) => void;
  onLimitChange: (limit: number) => void;
  onAutoRefreshChange: (enabled: boolean) => void;
  onTopCountChange?: (topCount: number) => void;
  topCountOptions?: number[];
  limitLabel: string;
  topLabel?: string;
}

export function LiveFeedControls({
  activeFilter,
  activeLimit,
  activeTopCount,
  autoRefreshEnabled,
  limitOptions,
  onFilterChange,
  onLimitChange,
  onAutoRefreshChange,
  onTopCountChange,
  topCountOptions,
  limitLabel,
  topLabel,
}: LiveFeedControlsProps) {
  return (
    <Paper elevation={0} sx={{ p: 2.25, borderRadius: 4, backgroundColor: "background.paper" }}>
      <Stack direction={{ xs: "column", xl: "row" }} spacing={2.5} alignItems={{ xl: "center" }}>
        <FilterRail activeFilter={activeFilter} onFilterChange={onFilterChange} />

        <Stack direction={{ xs: "column", md: "row" }} spacing={2} flexWrap="wrap" useFlexGap>
          <Stack spacing={1} sx={{ minWidth: { xs: "100%", md: 180 } }}>
            <Typography variant="subtitle2" sx={{ color: "text.secondary", fontWeight: 700 }}>
              {limitLabel}
            </Typography>
            <FormControl size="small">
              <InputLabel id="limit-control-label">Limit</InputLabel>
              <Select
                labelId="limit-control-label"
                value={String(activeLimit)}
                label="Limit"
                startAdornment={<TuneRoundedIcon fontSize="small" sx={{ mr: 1, color: "text.secondary" }} />}
                onChange={(event) => {
                  const nextLimit = Number(event.target.value);
                  log("frontend", "info", "component", `Limit changed to ${nextLimit}.`);
                  onLimitChange(nextLimit);
                }}
              >
                {limitOptions.map((candidate) => (
                  <MenuItem key={candidate} value={candidate}>
                    {candidate}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>

          {onTopCountChange && topCountOptions && activeTopCount ? (
            <Stack spacing={1} sx={{ minWidth: { xs: "100%", md: 180 } }}>
              <Typography variant="subtitle2" sx={{ color: "text.secondary", fontWeight: 700 }}>
                {topLabel ?? "Top N"}
              </Typography>
              <FormControl size="small">
                <InputLabel id="top-count-control-label">Top N</InputLabel>
                <Select
                  labelId="top-count-control-label"
                  value={String(activeTopCount)}
                  label="Top N"
                  onChange={(event) => {
                    const nextTopCount = Number(event.target.value);
                    log("frontend", "info", "component", `Priority top count changed to ${nextTopCount}.`);
                    onTopCountChange(nextTopCount);
                  }}
                >
                  {topCountOptions.map((candidate) => (
                    <MenuItem key={candidate} value={candidate}>
                      {candidate}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>
          ) : null}

          <Stack justifyContent="flex-end">
            <FormControlLabel
              control={
                <Switch
                  checked={autoRefreshEnabled}
                  onChange={(event) => {
                    const enabled = event.target.checked;
                    log("frontend", "info", "component", `Auto refresh toggled to ${enabled}.`);
                    onAutoRefreshChange(enabled);
                  }}
                />
              }
              label={
                <Stack direction="row" spacing={1} alignItems="center">
                  <AutorenewRoundedIcon fontSize="small" />
                  <span>Auto refresh</span>
                </Stack>
              }
            />
          </Stack>
        </Stack>
      </Stack>
    </Paper>
  );
}
