import NotificationsActiveRoundedIcon from "@mui/icons-material/NotificationsActiveRounded";
import PriorityHighRoundedIcon from "@mui/icons-material/PriorityHighRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import React from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Grid,
  Link,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { log } from "../../../logging_middleware/logger";
import { OrbitPager } from "./OrbitPager";
import { SignalCard } from "./SignalCard";
import type { CampusSignal } from "../utils/notificationShapes";

interface SignalShellProps {
  eyebrow: string;
  heading: string;
  description: string;
  records: CampusSignal[];
  unreadCount: number;
  readCount: number;
  loading: boolean;
  errorText: string | null;
  noticeText: string | null;
  usedFallback: boolean;
  lastUpdatedAt: string | null;
  page: number;
  pageCount: number;
  limit: number;
  totalCount: number;
  onPageChange: (page: number) => void;
  onRefresh: () => void;
  onMarkVisibleRead: () => void;
  emphasizePriority?: boolean;
  controlsSlot: React.ReactNode;
}

export function SignalShell({
  eyebrow,
  heading,
  description,
  records,
  unreadCount,
  readCount,
  loading,
  errorText,
  noticeText,
  usedFallback,
  lastUpdatedAt,
  page,
  pageCount,
  limit,
  totalCount,
  onPageChange,
  onRefresh,
  onMarkVisibleRead,
  emphasizePriority = false,
  controlsSlot,
}: SignalShellProps) {
  React.useEffect(() => {
    log("frontend", "info", "component", `${heading} shell mounted.`);

    return () => {
      log("frontend", "info", "component", `${heading} shell unmounted.`);
    };
  }, [heading]);

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
      <Stack spacing={3}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.5, md: 4 },
            background:
              "linear-gradient(135deg, rgba(138,59,18,0.96) 0%, rgba(36,95,115,0.92) 100%)",
            color: "white",
            overflow: "hidden",
            position: "relative",
          }}
        >
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(circle at top right, rgba(255,255,255,0.22), transparent 28%)",
              pointerEvents: "none",
            }}
          />
          <Grid container spacing={3} alignItems="center">
            <Grid size={{ xs: 12, md: 8 }}>
              <Stack spacing={1.5}>
                <Typography variant="overline" sx={{ opacity: 0.9, letterSpacing: "0.18em" }}>
                  {eyebrow}
                </Typography>
                <Typography variant="h3">{heading}</Typography>
                <Typography variant="body1" sx={{ maxWidth: 720, opacity: 0.92 }}>
                  {description}
                </Typography>
              </Stack>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Stack
                spacing={1.5}
                sx={{
                  p: 2,
                  borderRadius: 3,
                  backgroundColor: "rgba(255,255,255,0.12)",
                  backdropFilter: "blur(8px)",
                }}
              >
                <Stack direction="row" spacing={1} alignItems="center">
                  <NotificationsActiveRoundedIcon />
                  <Typography variant="subtitle1" fontWeight={700}>
                    Total visible records: {totalCount}
                  </Typography>
                </Stack>
                <Stack direction="row" spacing={1} alignItems="center">
                  <PriorityHighRoundedIcon />
                  <Typography variant="body2">
                    Switch views:
                    {" "}
                    <Link component={RouterLink} color="inherit" underline="hover" to="/">
                      Stream
                    </Link>
                    {" / "}
                    <Link component={RouterLink} color="inherit" underline="hover" to="/priority">
                      Priority
                    </Link>
                  </Typography>
                </Stack>
              </Stack>
            </Grid>
          </Grid>
        </Paper>

        {controlsSlot}

        <Paper elevation={0} sx={{ p: 2.25, borderRadius: 4, backgroundColor: "background.paper" }}>
          <Stack direction={{ xs: "column", lg: "row" }} spacing={2} justifyContent="space-between">
            <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
              <Chip label={`Unread: ${unreadCount}`} color="warning" />
              <Chip label={`Read: ${readCount}`} variant="outlined" />
              <Chip
                label={
                  lastUpdatedAt
                    ? `Last sync: ${new Intl.DateTimeFormat("en-IN", {
                        dateStyle: "short",
                        timeStyle: "short",
                      }).format(new Date(lastUpdatedAt))}`
                    : "Awaiting first sync"
                }
                variant="outlined"
              />
            </Stack>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25}>
              <Button
                variant="outlined"
                startIcon={<VisibilityRoundedIcon />}
                onClick={onMarkVisibleRead}
                disabled={records.length === 0}
              >
                Mark visible as read
              </Button>
              <Button variant="contained" startIcon={<RefreshRoundedIcon />} onClick={onRefresh}>
                Refresh feed
              </Button>
            </Stack>
          </Stack>
        </Paper>

        {noticeText ? (
          <Alert severity={usedFallback ? "warning" : "info"}>{noticeText}</Alert>
        ) : null}

        {errorText ? <Alert severity="error">{errorText}</Alert> : null}

        {loading ? (
          <Paper
            elevation={0}
            sx={{
              p: 6,
              display: "flex",
              justifyContent: "center",
              borderRadius: 4,
              backgroundColor: "background.paper",
            }}
          >
            <CircularProgress color="primary" />
          </Paper>
        ) : null}

        {!loading && records.length === 0 ? (
          <Paper
            elevation={0}
            sx={{
              p: 5,
              textAlign: "center",
              borderRadius: 4,
              backgroundColor: "background.paper",
            }}
          >
            <Typography variant="h6" sx={{ mb: 1 }}>
              No notifications match the current filter.
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              Try a different category or move to another page window.
            </Typography>
          </Paper>
        ) : null}

        {!loading && records.length > 0 ? (
          <>
            <Grid container spacing={2.25}>
              {records.map((signal) => (
                <Grid key={signal.signalId} size={{ xs: 12, md: 6 }}>
                  <SignalCard signal={signal} emphasizePriority={emphasizePriority} />
                </Grid>
              ))}
            </Grid>
            <OrbitPager
              page={page}
              pageCount={pageCount}
              limit={limit}
              totalCount={totalCount}
              onPageChange={onPageChange}
            />
          </>
        ) : null}
      </Stack>
    </Container>
  );
}
