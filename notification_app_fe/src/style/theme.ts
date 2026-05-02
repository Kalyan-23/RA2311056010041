import { createTheme } from "@mui/material/styles";

export const pulseTheme = createTheme({
  palette: {
    primary: {
      main: "#8a3b12",
      light: "#c56b37",
      dark: "#5a1f07",
    },
    secondary: {
      main: "#245f73",
    },
    background: {
      default: "#f6f1eb",
      paper: "#fffaf4",
    },
    success: {
      main: "#216f4f",
    },
    warning: {
      main: "#b66816",
    },
    text: {
      primary: "#1d1a17",
      secondary: "#5a524c",
    },
  },
  typography: {
    fontFamily: '"Trebuchet MS", "Segoe UI", sans-serif',
    h1: {
      fontWeight: 700,
      letterSpacing: "-0.02em",
    },
    h2: {
      fontWeight: 700,
      letterSpacing: "-0.02em",
    },
    h3: {
      fontWeight: 700,
    },
    button: {
      textTransform: "none",
      fontWeight: 700,
    },
  },
  shape: {
    borderRadius: 18,
  },
});

