import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import BoltRoundedIcon from "@mui/icons-material/BoltRounded";
import MarkEmailUnreadRoundedIcon from "@mui/icons-material/MarkEmailUnreadRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Stack,
  Typography,
} from "@mui/material";
import { log } from "../../../logging_middleware/logger";
import { useSeenRegistry } from "../state/SeenRegistry";
import { buildTimeLabel } from "../utils/timeLabel";
import type { CampusSignal } from "../utils/notificationShapes";

interface SignalCardProps {
  signal: CampusSignal;
  emphasizePriority?: boolean;
}

const accentMap: Record<CampusSignal["signalType"], string> = {
  Placement: "#2563eb",
  Result: "#0f766e",
  Event: "#64748b",
};

export function SignalCard({ signal, emphasizePriority = false }: SignalCardProps) {
  const { hasSeen, markSeen } = useSeenRegistry();
  const alreadySeen = hasSeen(signal.signalId);

  return (
    <Card
      elevation={0}
      sx={{
        height: "100%",
        border: "1px solid rgba(148, 163, 184, 0.18)",
        borderLeft: `4px solid ${accentMap[signal.signalType]}`,
        backgroundColor: alreadySeen ? "#f8fafc" : "background.paper",
        boxShadow: emphasizePriority
          ? "0 10px 24px rgba(37, 99, 235, 0.08)"
          : "0 4px 12px rgba(15, 23, 42, 0.05)",
        transition: "transform 180ms ease, box-shadow 180ms ease",
        "&:hover": {
          transform: "translateY(-1px)",
          boxShadow: "0 8px 18px rgba(15, 23, 42, 0.08)",
        },
      }}
    >
      <CardContent>
        <Stack spacing={2}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Chip
                icon={<BoltRoundedIcon />}
                label={signal.signalType}
                sx={{
                  backgroundColor: `${accentMap[signal.signalType]}14`,
                  color: accentMap[signal.signalType],
                  fontWeight: 700,
                }}
              />
              <Chip
                icon={alreadySeen ? <VisibilityRoundedIcon /> : <MarkEmailUnreadRoundedIcon />}
                label={alreadySeen ? "Read" : "Unread"}
                color={alreadySeen ? "default" : "warning"}
                variant={alreadySeen ? "outlined" : "filled"}
              />
            </Stack>
            {emphasizePriority ? (
              <Chip
                label="Priority Inbox"
                color="primary"
                sx={{ fontWeight: 700 }}
              />
            ) : null}
          </Stack>

          <Typography variant="h6" sx={{ fontSize: "1.05rem", lineHeight: 1.4 }}>
            {signal.messageText}
          </Typography>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ color: "text.secondary" }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <AccessTimeRoundedIcon fontSize="small" />
              <Typography variant="body2">{buildTimeLabel(signal.issuedAt)}</Typography>
            </Stack>
            <Typography variant="body2">Source: {signal.originLabel}</Typography>
          </Stack>

          <Box>
            <Button
              variant={alreadySeen ? "outlined" : "contained"}
              onClick={() => {
                log("frontend", "info", "component", `Notification opened: ${signal.signalId}`);
                markSeen(signal.signalId);
              }}
            >
              {alreadySeen ? "Viewed" : "Mark as Read"}
            </Button>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}
