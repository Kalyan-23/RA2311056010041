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
  Placement: "#8a3b12",
  Result: "#245f73",
  Event: "#216f4f",
};

export function SignalCard({ signal, emphasizePriority = false }: SignalCardProps) {
  const { hasSeen, markSeen } = useSeenRegistry();
  const alreadySeen = hasSeen(signal.signalId);

  return (
    <Card
      elevation={0}
      sx={{
        height: "100%",
        border: "1px solid rgba(29, 26, 23, 0.08)",
        borderLeft: `6px solid ${accentMap[signal.signalType]}`,
        backgroundColor: alreadySeen ? "rgba(255, 250, 244, 0.72)" : "background.paper",
        boxShadow: emphasizePriority
          ? "0 18px 40px rgba(138, 59, 18, 0.12)"
          : "0 10px 24px rgba(29, 26, 23, 0.06)",
        transition: "transform 180ms ease, box-shadow 180ms ease",
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: "0 16px 30px rgba(29, 26, 23, 0.12)",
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

